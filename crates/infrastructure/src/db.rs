use std::path::Path;
use std::time::Duration;

use sqlx::sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions, SqliteSynchronous};
use sqlx::{Pool, Sqlite};
use studio_shared::{AppError, AppResult};

pub type DbPool = Pool<Sqlite>;

const BUSY_TIMEOUT_MS: u64 = 5000;
const MAX_CONNECTIONS: u32 = 5;

#[derive(Debug, Clone)]
pub struct DatabaseConfig {
    pub path: String,
    pub create_if_missing: bool,
}

impl DatabaseConfig {
    pub fn new(path: impl Into<String>) -> Self {
        Self { path: path.into(), create_if_missing: true }
    }
}

pub async fn connect(config: &DatabaseConfig) -> AppResult<DbPool> {
    if let Some(parent) = Path::new(&config.path).parent() {
        if !parent.as_os_str().is_empty() {
            std::fs::create_dir_all(parent).map_err(|e| {
                AppError::internal(format!("failed to create database directory: {e}"))
            })?;
        }
    }

    let options = SqliteConnectOptions::new()
        .filename(Path::new(&config.path))
        .create_if_missing(config.create_if_missing)
        .foreign_keys(true)
        .journal_mode(SqliteJournalMode::Wal)
        .synchronous(SqliteSynchronous::Normal)
        .busy_timeout(Duration::from_millis(BUSY_TIMEOUT_MS));

    let pool = SqlitePoolOptions::new()
        .max_connections(MAX_CONNECTIONS)
        .connect_with(options)
        .await
        .map_err(|e| AppError::internal(format!("failed to connect to sqlite database: {e}")))?;

    Ok(pool)
}

pub async fn run_migrations(pool: &DbPool) -> AppResult<()> {
    sqlx::migrate!("../../migrations/sqlite")
        .run(pool)
        .await
        .map_err(|e| AppError::internal(format!("database migration failed: {e}")))?;
    Ok(())
}

pub async fn initialize(config: &DatabaseConfig) -> AppResult<DbPool> {
    let pool = connect(config).await?;
    run_migrations(&pool).await?;
    Ok(pool)
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::Row;
    use tempfile::tempdir;

    #[tokio::test]
    async fn initialize_runs_migrations_and_enforces_foreign_keys() {
        let dir = tempdir().expect("tempdir");
        let db_path = dir.path().join("studio.db");
        let config = DatabaseConfig::new(db_path.to_string_lossy().to_string());

        let pool = initialize(&config).await.expect("db should initialize");

        let fk: i64 = sqlx::query_scalar("PRAGMA foreign_keys;")
            .fetch_one(&pool)
            .await
            .expect("pragma foreign_keys");
        assert_eq!(fk, 1);

        let journal_mode: String = sqlx::query_scalar("PRAGMA journal_mode;")
            .fetch_one(&pool)
            .await
            .expect("pragma journal_mode");
        assert_eq!(journal_mode.to_lowercase(), "wal");

        let err = sqlx::query(
            "INSERT INTO documents (id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at)
             VALUES ('01TESTDOC0000000000000000', 'missing_project', 'Doc', NULL, NULL, '', '2026-03-11T00:00:00Z', '2026-03-11T00:00:00Z', NULL)",
        )
        .execute(&pool)
        .await
        .expect_err("foreign key should fail");
        let msg = err.to_string().to_lowercase();
        assert!(msg.contains("foreign key"));

        pool.close().await;
    }

    #[tokio::test]
    async fn can_insert_and_query_project_and_document() {
        let dir = tempdir().expect("tempdir");
        let db_path = dir.path().join("studio.db");
        let config = DatabaseConfig::new(db_path.to_string_lossy().to_string());
        let pool = initialize(&config).await.expect("db should initialize");

        sqlx::query(
            "INSERT INTO projects (id, name, description, created_at, updated_at, archived_at)
             VALUES (?1, ?2, ?3, ?4, ?5, NULL)",
        )
        .bind("01TESTPRJ000000000000000")
        .bind("My Project")
        .bind("desc")
        .bind("2026-03-11T00:00:00Z")
        .bind("2026-03-11T00:00:00Z")
        .execute(&pool)
        .await
        .expect("insert project");

        sqlx::query(
            "INSERT INTO documents (id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at)
             VALUES (?1, ?2, ?3, NULL, 'text/markdown', '# Hello', ?4, ?5, NULL)",
        )
        .bind("01TESTDOC0000000000000000")
        .bind("01TESTPRJ000000000000000")
        .bind("Hello")
        .bind("2026-03-11T00:00:00Z")
        .bind("2026-03-11T00:00:00Z")
        .execute(&pool)
        .await
        .expect("insert document");

        let row = sqlx::query(
            "SELECT d.title, d.content_markdown, p.name as project_name
             FROM documents d JOIN projects p ON p.id = d.project_id WHERE d.id = ?1",
        )
        .bind("01TESTDOC0000000000000000")
        .fetch_one(&pool)
        .await
        .expect("query document");

        let title: String = row.get("title");
        let content: String = row.get("content_markdown");
        let project_name: String = row.get("project_name");
        assert_eq!(title, "Hello");
        assert_eq!(content, "# Hello");
        assert_eq!(project_name, "My Project");

        pool.close().await;
    }
}
