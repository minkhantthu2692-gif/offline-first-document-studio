//! Application layer: use cases and orchestration.
//!
//! Depends inward on domain/shared. No Tauri/SQLx/HTTP/UI dependencies.

pub mod ports;

use studio_domain::{Document, HealthStatus, Project};
use studio_shared::{AppError, AppResult};

pub use ports::{
    CreateDocumentInput, CreateProjectInput, DocumentRepository, ProjectRepository,
    UpdateDocumentContentInput,
};

/// Returns a basic health status for bootstrap/smoke checks.
pub fn get_health() -> AppResult<HealthStatus> {
    tracing::debug!("health check requested");
    Ok(HealthStatus::ok())
}

pub async fn create_project<R: ProjectRepository + Sync>(
    repo: &R,
    input: CreateProjectInput,
) -> AppResult<Project> {
    validate_project_name(&input.name)?;
    repo.create_project(input).await
}

pub async fn list_projects<R: ProjectRepository + Sync>(repo: &R) -> AppResult<Vec<Project>> {
    repo.list_projects().await
}

pub async fn create_document<R: DocumentRepository + Sync>(
    repo: &R,
    input: CreateDocumentInput,
) -> AppResult<Document> {
    validate_document_title(&input.title)?;
    if input.project_id.trim().is_empty() {
        return Err(AppError::validation("project_id is required"));
    }
    repo.create_document(input).await
}

pub async fn list_documents_by_project<R: DocumentRepository + Sync>(
    repo: &R,
    project_id: &str,
) -> AppResult<Vec<Document>> {
    if project_id.trim().is_empty() {
        return Err(AppError::validation("project_id is required"));
    }
    repo.list_documents_by_project(project_id).await
}

pub async fn get_document<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
) -> AppResult<Option<Document>> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    repo.get_document(document_id).await
}

pub async fn update_document_content<R: DocumentRepository + Sync>(
    repo: &R,
    input: UpdateDocumentContentInput,
) -> AppResult<Document> {
    if input.document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    repo.update_document_content(input).await
}

pub async fn delete_document<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
    now_utc: &str,
) -> AppResult<()> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    repo.soft_delete_document(document_id, now_utc).await
}

pub async fn rename_document<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
    title: &str,
    now_utc: &str,
) -> AppResult<Document> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    validate_document_title(title)?;
    repo.rename_document(document_id, title.trim(), now_utc).await
}

pub async fn count_document_versions<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
) -> AppResult<i64> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    repo.count_document_versions(document_id).await
}

pub async fn list_document_versions<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
    limit: i64,
) -> AppResult<Vec<studio_domain::DocumentVersion>> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    let safe_limit = limit.clamp(1, 100);
    repo.list_document_versions(document_id, safe_limit).await
}

pub async fn restore_document_version<R: DocumentRepository + Sync>(
    repo: &R,
    document_id: &str,
    version_id: &str,
    now_utc: &str,
) -> AppResult<Document> {
    if document_id.trim().is_empty() {
        return Err(AppError::validation("document_id is required"));
    }
    if version_id.trim().is_empty() {
        return Err(AppError::validation("version_id is required"));
    }
    let content = repo
        .get_document_version_content(document_id, version_id)
        .await?
        .ok_or_else(|| AppError::not_found("document version not found"))?;
    update_document_content(
        repo,
        UpdateDocumentContentInput {
            document_id: document_id.to_string(),
            content_markdown: content,
            now_utc: now_utc.to_string(),
        },
    )
    .await
}

fn validate_project_name(name: &str) -> AppResult<()> {
    if name.trim().is_empty() {
        return Err(AppError::validation("project name is required"));
    }
    if name.chars().count() > 200 {
        return Err(AppError::validation("project name is too long"));
    }
    Ok(())
}

fn validate_document_title(title: &str) -> AppResult<()> {
    if title.trim().is_empty() {
        return Err(AppError::validation("document title is required"));
    }
    if title.chars().count() > 300 {
        return Err(AppError::validation("document title is too long"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn get_health_returns_ok() {
        let health = get_health().expect("health should be available");
        assert_eq!(health.status, "ok");
    }

    #[test]
    fn validate_project_name_rejects_empty() {
        let err = validate_project_name("   ").expect_err("should fail");
        assert_eq!(err.code, studio_shared::ErrorCode::Validation);
    }
}
