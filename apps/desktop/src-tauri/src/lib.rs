use std::path::PathBuf;

use studio_application::{
    count_document_versions, create_document, create_project, delete_document, get_document,
    get_health as get_health_use_case, list_documents_by_project, list_projects, rename_document,
    update_document_content, CreateDocumentInput, CreateProjectInput, UpdateDocumentContentInput,
};
use studio_domain::{Document, HealthStatus, Project};
use studio_infrastructure::db::{self, DatabaseConfig, DbPool};
use studio_infrastructure::files;
use studio_infrastructure::ids;
use studio_infrastructure::repositories::{SqliteDocumentRepository, SqliteProjectRepository};
use studio_shared::AppError;
use tauri::{Manager, State};

struct AppState {
    pool: DbPool,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateProjectRequest {
    name: String,
    description: Option<String>,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateDocumentRequest {
    project_id: String,
    title: String,
    content_markdown: Option<String>,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct UpdateDocumentContentRequest {
    document_id: String,
    content_markdown: String,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct ImportMarkdownRequest {
    project_id: String,
    source_path: String,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct ExportMarkdownRequest {
    document_id: String,
    target_path: String,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct RenameDocumentRequest {
    document_id: String,
    title: String,
}

fn db_path(app: &tauri::AppHandle) -> Result<PathBuf, AppError> {
    let base = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::internal(format!("failed to resolve app data dir: {e}")))?;
    Ok(base.join("studio.db"))
}

/// Thin Tauri command: delegates to application use case.
#[tauri::command]
fn get_health() -> Result<HealthStatus, AppError> {
    get_health_use_case()
}

#[tauri::command]
async fn list_projects_command(state: State<'_, AppState>) -> Result<Vec<Project>, AppError> {
    let repo = SqliteProjectRepository::new(state.pool.clone());
    list_projects(&repo).await
}

#[tauri::command]
async fn create_project_command(
    state: State<'_, AppState>,
    request: CreateProjectRequest,
) -> Result<Project, AppError> {
    let repo = SqliteProjectRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    create_project(
        &repo,
        CreateProjectInput {
            id: ids::new_id(),
            name: request.name.trim().to_string(),
            description: request
                .description
                .map(|d| d.trim().to_string())
                .filter(|d| !d.is_empty()),
            now_utc: now,
        },
    )
    .await
}

#[tauri::command]
async fn list_documents_command(
    state: State<'_, AppState>,
    project_id: String,
) -> Result<Vec<Document>, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    list_documents_by_project(&repo, &project_id).await
}

#[tauri::command]
async fn create_document_command(
    state: State<'_, AppState>,
    request: CreateDocumentRequest,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    create_document(
        &repo,
        CreateDocumentInput {
            id: ids::new_id(),
            project_id: request.project_id,
            title: request.title.trim().to_string(),
            source_path: None,
            source_mime: Some("text/markdown".to_string()),
            content_markdown: request.content_markdown.unwrap_or_default(),
            now_utc: now,
        },
    )
    .await
}

#[tauri::command]
async fn get_document_command(
    state: State<'_, AppState>,
    document_id: String,
) -> Result<Option<Document>, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    get_document(&repo, &document_id).await
}

#[tauri::command]
async fn update_document_content_command(
    state: State<'_, AppState>,
    request: UpdateDocumentContentRequest,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    update_document_content(
        &repo,
        UpdateDocumentContentInput {
            document_id: request.document_id,
            content_markdown: request.content_markdown,
            now_utc: now,
        },
    )
    .await
}

#[tauri::command]
async fn import_markdown_command(
    state: State<'_, AppState>,
    request: ImportMarkdownRequest,
) -> Result<Document, AppError> {
    let (title, content) = files::read_markdown_file(&request.source_path)?;
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    create_document(
        &repo,
        CreateDocumentInput {
            id: ids::new_id(),
            project_id: request.project_id,
            title,
            source_path: Some(request.source_path),
            source_mime: Some("text/markdown".to_string()),
            content_markdown: content,
            now_utc: now,
        },
    )
    .await
}

#[tauri::command]
async fn export_markdown_command(
    state: State<'_, AppState>,
    request: ExportMarkdownRequest,
) -> Result<(), AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let doc = get_document(&repo, &request.document_id)
        .await?
        .ok_or_else(|| AppError::not_found("document not found"))?;
    files::export_markdown_file(&request.target_path, &doc.content_markdown, false)
}

#[tauri::command]
async fn delete_document_command(
    state: State<'_, AppState>,
    document_id: String,
) -> Result<(), AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    delete_document(&repo, &document_id, &now).await
}

#[tauri::command]
async fn rename_document_command(
    state: State<'_, AppState>,
    request: RenameDocumentRequest,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    rename_document(&repo, &request.document_id, &request.title, &now).await
}

#[tauri::command]
async fn count_document_versions_command(
    state: State<'_, AppState>,
    document_id: String,
) -> Result<i64, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    count_document_versions(&repo, &document_id).await
}

#[tauri::command]
async fn list_document_versions_command(
    state: State<'_, AppState>,
    document_id: String,
    limit: Option<i64>,
) -> Result<Vec<studio_domain::DocumentVersion>, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    studio_application::list_document_versions(&repo, &document_id, limit.unwrap_or(20)).await
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct RestoreDocumentVersionRequest {
    document_id: String,
    version_id: String,
}

#[tauri::command]
async fn restore_document_version_command(
    state: State<'_, AppState>,
    request: RestoreDocumentVersionRequest,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepository::new(state.pool.clone());
    let now = ids::now_utc_rfc3339()?;
    studio_application::restore_document_version(
        &repo,
        &request.document_id,
        &request.version_id,
        &now,
    )
    .await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    studio_infrastructure::init_logging();

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let path = db_path(app.handle())?;
            let config = DatabaseConfig::new(path.to_string_lossy().to_string());
            let pool = tauri::async_runtime::block_on(db::initialize(&config))?;
            app.manage(AppState { pool });
            tracing::info!("database initialized");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_health,
            list_projects_command,
            create_project_command,
            list_documents_command,
            create_document_command,
            get_document_command,
            update_document_content_command,
            import_markdown_command,
            export_markdown_command,
            delete_document_command,
            rename_document_command,
            count_document_versions_command,
            list_document_versions_command,
            restore_document_version_command
        ])
        .run(tauri::generate_context!())
        .expect("error while running Offline-First Document Studio");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_command_returns_ok() {
        let health = get_health().expect("health command should succeed");
        assert_eq!(health.status, "ok");
    }
}
