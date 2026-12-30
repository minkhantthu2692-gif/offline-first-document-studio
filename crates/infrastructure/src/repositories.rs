use sqlx::Row;
use studio_application::{
    CreateDocumentInput, CreateProjectInput, DocumentRepository, ProjectRepository,
    UpdateDocumentContentInput,
};
use studio_domain::{Document, Project};
use studio_shared::{AppError, AppResult};

use crate::db::DbPool;

#[derive(Clone)]
pub struct SqliteProjectRepository {
    pool: DbPool,
}

impl SqliteProjectRepository {
    pub fn new(pool: DbPool) -> Self {
        Self { pool }
    }
}

impl ProjectRepository for SqliteProjectRepository {
    async fn create_project(&self, input: CreateProjectInput) -> AppResult<Project> {
        sqlx::query(
            "INSERT INTO projects (id, name, description, created_at, updated_at, archived_at)
             VALUES (?1, ?2, ?3, ?4, ?5, NULL)",
        )
        .bind(&input.id)
        .bind(&input.name)
        .bind(&input.description)
        .bind(&input.now_utc)
        .bind(&input.now_utc)
        .execute(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(Project {
            id: input.id,
            name: input.name,
            description: input.description,
            created_at: input.now_utc.clone(),
            updated_at: input.now_utc,
            archived_at: None,
        })
    }

    async fn list_projects(&self) -> AppResult<Vec<Project>> {
        let rows = sqlx::query(
            "SELECT id, name, description, created_at, updated_at, archived_at
             FROM projects
             WHERE archived_at IS NULL
             ORDER BY updated_at DESC, id DESC",
        )
        .fetch_all(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(rows.into_iter().map(row_to_project).collect())
    }
}

#[derive(Clone)]
pub struct SqliteDocumentRepository {
    pool: DbPool,
}

impl SqliteDocumentRepository {
    pub fn new(pool: DbPool) -> Self {
        Self { pool }
    }
}

impl DocumentRepository for SqliteDocumentRepository {
    async fn create_document(&self, input: CreateDocumentInput) -> AppResult<Document> {
        sqlx::query(
            "INSERT INTO documents (
                id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at
             ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, NULL)",
        )
        .bind(&input.id)
        .bind(&input.project_id)
        .bind(&input.title)
        .bind(&input.source_path)
        .bind(&input.source_mime)
        .bind(&input.content_markdown)
        .bind(&input.now_utc)
        .bind(&input.now_utc)
        .execute(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(Document {
            id: input.id,
            project_id: input.project_id,
            title: input.title,
            source_path: input.source_path,
            source_mime: input.source_mime,
            content_markdown: input.content_markdown,
            created_at: input.now_utc.clone(),
            updated_at: input.now_utc,
            deleted_at: None,
        })
    }

    async fn list_documents_by_project(&self, project_id: &str) -> AppResult<Vec<Document>> {
        let rows = sqlx::query(
            "SELECT id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at
             FROM documents
             WHERE project_id = ?1 AND deleted_at IS NULL
             ORDER BY updated_at DESC, id DESC",
        )
        .bind(project_id)
        .fetch_all(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(rows.into_iter().map(row_to_document).collect())
    }

    async fn get_document(&self, document_id: &str) -> AppResult<Option<Document>> {
        let row = sqlx::query(
            "SELECT id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at
             FROM documents
             WHERE id = ?1 AND deleted_at IS NULL",
        )
        .bind(document_id)
        .fetch_optional(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(row.map(row_to_document))
    }

    async fn update_document_content(
        &self,
        input: UpdateDocumentContentInput,
    ) -> AppResult<Document> {
        let mut tx = self.pool.begin().await.map_err(map_sqlx_error)?;

        let existing = sqlx::query(
            "SELECT id, project_id, title, source_path, source_mime, content_markdown, created_at, updated_at, deleted_at
             FROM documents WHERE id = ?1 AND deleted_at IS NULL",
        )
        .bind(&input.document_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(map_sqlx_error)?
        .map(row_to_document)
        .ok_or_else(|| AppError::not_found("document not found"))?;

        if existing.content_markdown == input.content_markdown {
            tx.commit().await.map_err(map_sqlx_error)?;
            return Ok(existing);
        }

        let next_version_no: i64 = sqlx::query_scalar(
            "SELECT COALESCE(MAX(version_no), 0) + 1 FROM document_versions WHERE document_id = ?1",
        )
        .bind(&input.document_id)
        .fetch_one(&mut *tx)
        .await
        .map_err(map_sqlx_error)?;

        let version_id = format!("{}-v{}", input.document_id, next_version_no);
        sqlx::query(
            "INSERT INTO document_versions (id, document_id, version_no, title, content_markdown, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        )
        .bind(version_id)
        .bind(&input.document_id)
        .bind(next_version_no)
        .bind(&existing.title)
        .bind(&input.content_markdown)
        .bind(&input.now_utc)
        .execute(&mut *tx)
        .await
        .map_err(map_sqlx_error)?;

        // Retention: keep latest 50 snapshots per document (MVP; configurable later).
        sqlx::query(
            "DELETE FROM document_versions
             WHERE document_id = ?1
               AND version_no NOT IN (
                 SELECT version_no FROM document_versions
                 WHERE document_id = ?1
                 ORDER BY version_no DESC
                 LIMIT 50
               )",
        )
        .bind(&input.document_id)
        .execute(&mut *tx)
        .await
        .map_err(map_sqlx_error)?;

        let result = sqlx::query(
            "UPDATE documents
             SET content_markdown = ?1, updated_at = ?2
             WHERE id = ?3 AND deleted_at IS NULL",
        )
        .bind(&input.content_markdown)
        .bind(&input.now_utc)
        .bind(&input.document_id)
        .execute(&mut *tx)
        .await
        .map_err(map_sqlx_error)?;

        if result.rows_affected() == 0 {
            return Err(AppError::not_found("document not found"));
        }

        tx.commit().await.map_err(map_sqlx_error)?;

        self.get_document(&input.document_id)
            .await?
            .ok_or_else(|| AppError::not_found("document not found after update"))
    }

    async fn soft_delete_document(&self, document_id: &str, now_utc: &str) -> AppResult<()> {
        let result = sqlx::query(
            "UPDATE documents SET deleted_at = ?1, updated_at = ?1 WHERE id = ?2 AND deleted_at IS NULL",
        )
        .bind(now_utc)
        .bind(document_id)
        .execute(&self.pool)
        .await
        .map_err(map_sqlx_error)?;
        if result.rows_affected() == 0 {
            return Err(AppError::not_found("document not found"));
        }
        Ok(())
    }

    async fn rename_document(
        &self,
        document_id: &str,
        title: &str,
        now_utc: &str,
    ) -> AppResult<Document> {
        let result = sqlx::query(
            "UPDATE documents SET title = ?1, updated_at = ?2 WHERE id = ?3 AND deleted_at IS NULL",
        )
        .bind(title)
        .bind(now_utc)
        .bind(document_id)
        .execute(&self.pool)
        .await
        .map_err(map_sqlx_error)?;
        if result.rows_affected() == 0 {
            return Err(AppError::not_found("document not found"));
        }
        self.get_document(document_id)
            .await?
            .ok_or_else(|| AppError::not_found("document not found after rename"))
    }

    async fn count_document_versions(&self, document_id: &str) -> AppResult<i64> {
        let count: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM document_versions WHERE document_id = ?1")
                .bind(document_id)
                .fetch_one(&self.pool)
                .await
                .map_err(map_sqlx_error)?;
        Ok(count)
    }

    async fn list_document_versions(
        &self,
        document_id: &str,
        limit: i64,
    ) -> AppResult<Vec<studio_domain::DocumentVersion>> {
        let rows = sqlx::query(
            "SELECT id, document_id, version_no, title, created_at
             FROM document_versions
             WHERE document_id = ?1
             ORDER BY version_no DESC
             LIMIT ?2",
        )
        .bind(document_id)
        .bind(limit)
        .fetch_all(&self.pool)
        .await
        .map_err(map_sqlx_error)?;

        Ok(rows
            .into_iter()
            .map(|row| studio_domain::DocumentVersion {
                id: row.get("id"),
                document_id: row.get("document_id"),
                version_no: row.get("version_no"),
                title: row.get("title"),
                created_at: row.get("created_at"),
            })
            .collect())
    }

    async fn get_document_version_content(
        &self,
        document_id: &str,
        version_id: &str,
    ) -> AppResult<Option<String>> {
        let row = sqlx::query(
            "SELECT content_markdown FROM document_versions WHERE document_id = ?1 AND id = ?2",
        )
        .bind(document_id)
        .bind(version_id)
        .fetch_optional(&self.pool)
        .await
        .map_err(map_sqlx_error)?;
        Ok(row.map(|r| r.get("content_markdown")))
    }
}

fn row_to_project(row: sqlx::sqlite::SqliteRow) -> Project {
    Project {
        id: row.get("id"),
        name: row.get("name"),
        description: row.get("description"),
        created_at: row.get("created_at"),
        updated_at: row.get("updated_at"),
        archived_at: row.get("archived_at"),
    }
}

fn row_to_document(row: sqlx::sqlite::SqliteRow) -> Document {
    Document {
        id: row.get("id"),
        project_id: row.get("project_id"),
        title: row.get("title"),
        source_path: row.get("source_path"),
        source_mime: row.get("source_mime"),
        content_markdown: row.get("content_markdown"),
        created_at: row.get("created_at"),
        updated_at: row.get("updated_at"),
        deleted_at: row.get("deleted_at"),
    }
}

fn map_sqlx_error(err: sqlx::Error) -> AppError {
    match &err {
        sqlx::Error::Database(db_err) => {
            if db_err.is_foreign_key_violation() {
                return AppError::validation("related record was not found");
            }
            if db_err.is_unique_violation() {
                return AppError::validation("record already exists");
            }
            AppError::internal(format!("database error: {}", db_err.message()))
        }
        sqlx::Error::RowNotFound => AppError::not_found("record not found"),
        _ => AppError::internal(format!("database operation failed: {err}")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::{initialize, DatabaseConfig};
    use studio_application::{
        create_document, create_project, get_document, list_documents_by_project, list_projects,
        CreateDocumentInput, CreateProjectInput,
    };
    use tempfile::tempdir;

    #[tokio::test]
    async fn project_and_document_repositories_round_trip() {
        let dir = tempdir().expect("tempdir");
        let db_path = dir.path().join("studio.db");
        let pool = initialize(&DatabaseConfig::new(db_path.to_string_lossy().to_string()))
            .await
            .expect("db init");

        let project_repo = SqliteProjectRepository::new(pool.clone());
        let document_repo = SqliteDocumentRepository::new(pool.clone());

        let project = create_project(
            &project_repo,
            CreateProjectInput {
                id: "01PRJ00000000000000000000".to_string(),
                name: "Project Alpha".to_string(),
                description: Some("First".to_string()),
                now_utc: "2026-03-11T00:00:00Z".to_string(),
            },
        )
        .await
        .expect("create project");

        assert_eq!(project.name, "Project Alpha");

        let projects = list_projects(&project_repo).await.expect("list projects");
        assert_eq!(projects.len(), 1);
        assert_eq!(projects[0].id, "01PRJ00000000000000000000");

        let doc = create_document(
            &document_repo,
            CreateDocumentInput {
                id: "01DOC00000000000000000000".to_string(),
                project_id: project.id.clone(),
                title: "Notes".to_string(),
                source_path: None,
                source_mime: Some("text/markdown".to_string()),
                content_markdown: "# Notes".to_string(),
                now_utc: "2026-03-11T00:01:00Z".to_string(),
            },
        )
        .await
        .expect("create document");

        let docs = list_documents_by_project(&document_repo, &project.id).await.expect("list docs");
        assert_eq!(docs.len(), 1);
        assert_eq!(docs[0].id, doc.id);

        let fetched = get_document(&document_repo, "01DOC00000000000000000000")
            .await
            .expect("get doc")
            .expect("doc exists");
        assert_eq!(fetched.title, "Notes");
        assert_eq!(fetched.content_markdown, "# Notes");

        let renamed = studio_application::rename_document(
            &document_repo,
            &doc.id,
            "Renamed Notes",
            "2026-03-11T00:01:30Z",
        )
        .await
        .expect("rename document");
        assert_eq!(renamed.title, "Renamed Notes");

        let updated = studio_application::update_document_content(
            &document_repo,
            studio_application::UpdateDocumentContentInput {
                document_id: doc.id.clone(),
                content_markdown: "# Updated".to_string(),
                now_utc: "2026-03-11T00:02:00Z".to_string(),
            },
        )
        .await
        .expect("update content");
        assert_eq!(updated.content_markdown, "# Updated");

        let version_count: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM document_versions WHERE document_id = ?1")
                .bind(&doc.id)
                .fetch_one(&pool)
                .await
                .expect("count versions");
        assert_eq!(version_count, 1);

        // unchanged content should not create a duplicate snapshot
        let unchanged = studio_application::update_document_content(
            &document_repo,
            studio_application::UpdateDocumentContentInput {
                document_id: doc.id.clone(),
                content_markdown: "# Updated".to_string(),
                now_utc: "2026-03-11T00:02:30Z".to_string(),
            },
        )
        .await
        .expect("unchanged update");
        assert_eq!(unchanged.content_markdown, "# Updated");
        let version_count_after_noop: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM document_versions WHERE document_id = ?1")
                .bind(&doc.id)
                .fetch_one(&pool)
                .await
                .expect("count versions after noop");
        assert_eq!(version_count_after_noop, 1);

        let updated_v2 = studio_application::update_document_content(
            &document_repo,
            studio_application::UpdateDocumentContentInput {
                document_id: doc.id.clone(),
                content_markdown: "# Updated v2".to_string(),
                now_utc: "2026-03-11T00:02:45Z".to_string(),
            },
        )
        .await
        .expect("update content v2");
        assert_eq!(updated_v2.content_markdown, "# Updated v2");

        let versions = studio_application::list_document_versions(&document_repo, &doc.id, 10)
            .await
            .expect("list versions");
        assert_eq!(versions.len(), 2);
        assert_eq!(versions[0].version_no, 2); // newest first

        // restore to v1 content ("# Updated") - should apply content and create snapshot
        let v1 = versions.iter().find(|v| v.version_no == 1).expect("v1");
        let restored = studio_application::restore_document_version(
            &document_repo,
            &doc.id,
            &v1.id,
            "2026-03-11T00:03:00Z",
        )
        .await
        .expect("restore version");
        assert_eq!(restored.content_markdown, "# Updated");

        let version_count_after_restore: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM document_versions WHERE document_id = ?1")
                .bind(&doc.id)
                .fetch_one(&pool)
                .await
                .expect("count versions after restore");
        assert_eq!(version_count_after_restore, 3); // v1, v2, and snapshot created by restore

        let missing = get_document(&document_repo, "missing").await.expect("query missing");
        assert!(missing.is_none());

        studio_application::delete_document(&document_repo, &doc.id, "2026-03-11T00:02:00Z")
            .await
            .expect("delete document");
        let deleted = get_document(&document_repo, &doc.id).await.expect("query deleted");
        assert!(deleted.is_none());

        pool.close().await;
    }

    #[tokio::test]
    async fn version_snapshots_are_capped_per_document() {
        let dir = tempdir().expect("tempdir");
        let db_path = dir.path().join("studio.db");
        let pool = initialize(&DatabaseConfig::new(db_path.to_string_lossy().to_string()))
            .await
            .expect("db init");

        let project_repo = SqliteProjectRepository::new(pool.clone());
        let document_repo = SqliteDocumentRepository::new(pool.clone());

        let project = create_project(
            &project_repo,
            CreateProjectInput {
                id: "01PRJRETENTION00000000000".to_string(),
                name: "Retention".to_string(),
                description: None,
                now_utc: "2026-03-11T00:00:00Z".to_string(),
            },
        )
        .await
        .expect("create project");

        create_document(
            &document_repo,
            CreateDocumentInput {
                id: "01DOCRETENTION00000000000".to_string(),
                project_id: project.id,
                title: "Doc".to_string(),
                source_path: None,
                source_mime: Some("text/markdown".to_string()),
                content_markdown: "v0".to_string(),
                now_utc: "2026-03-11T00:00:00Z".to_string(),
            },
        )
        .await
        .expect("create doc");

        for i in 1..=55 {
            studio_application::update_document_content(
                &document_repo,
                studio_application::UpdateDocumentContentInput {
                    document_id: "01DOCRETENTION00000000000".to_string(),
                    content_markdown: format!("v{i}"),
                    now_utc: format!("2026-03-11T00:{:02}:00Z", i.min(59)),
                },
            )
            .await
            .expect("update content");
        }

        let count: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM document_versions WHERE document_id = ?1")
                .bind("01DOCRETENTION00000000000")
                .fetch_one(&pool)
                .await
                .expect("count versions");
        assert_eq!(count, 50);

        let versions = studio_application::list_document_versions(
            &document_repo,
            "01DOCRETENTION00000000000",
            100,
        )
        .await
        .expect("list versions");
        assert_eq!(versions.len(), 50);
        assert_eq!(versions[0].version_no, 55);
        assert_eq!(versions.last().expect("last").version_no, 6);

        pool.close().await;
    }
}
