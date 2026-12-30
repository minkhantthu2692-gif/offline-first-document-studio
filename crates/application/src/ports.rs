use studio_domain::{Document, Project};
use studio_shared::AppResult;

#[derive(Debug, Clone)]
pub struct CreateProjectInput {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub now_utc: String,
}

#[derive(Debug, Clone)]
pub struct CreateDocumentInput {
    pub id: String,
    pub project_id: String,
    pub title: String,
    pub source_path: Option<String>,
    pub source_mime: Option<String>,
    pub content_markdown: String,
    pub now_utc: String,
}

#[derive(Debug, Clone)]
pub struct UpdateDocumentContentInput {
    pub document_id: String,
    pub content_markdown: String,
    pub now_utc: String,
}

pub trait ProjectRepository {
    fn create_project(
        &self,
        input: CreateProjectInput,
    ) -> impl std::future::Future<Output = AppResult<Project>> + Send;

    fn list_projects(&self) -> impl std::future::Future<Output = AppResult<Vec<Project>>> + Send;
}

pub trait DocumentRepository {
    fn create_document(
        &self,
        input: CreateDocumentInput,
    ) -> impl std::future::Future<Output = AppResult<Document>> + Send;

    fn list_documents_by_project(
        &self,
        project_id: &str,
    ) -> impl std::future::Future<Output = AppResult<Vec<Document>>> + Send;

    fn get_document(
        &self,
        document_id: &str,
    ) -> impl std::future::Future<Output = AppResult<Option<Document>>> + Send;

    fn update_document_content(
        &self,
        input: UpdateDocumentContentInput,
    ) -> impl std::future::Future<Output = AppResult<Document>> + Send;

    fn soft_delete_document(
        &self,
        document_id: &str,
        now_utc: &str,
    ) -> impl std::future::Future<Output = AppResult<()>> + Send;

    fn rename_document(
        &self,
        document_id: &str,
        title: &str,
        now_utc: &str,
    ) -> impl std::future::Future<Output = AppResult<Document>> + Send;

    fn count_document_versions(
        &self,
        document_id: &str,
    ) -> impl std::future::Future<Output = AppResult<i64>> + Send;

    fn list_document_versions(
        &self,
        document_id: &str,
        limit: i64,
    ) -> impl std::future::Future<Output = AppResult<Vec<studio_domain::DocumentVersion>>> + Send;

    fn get_document_version_content(
        &self,
        document_id: &str,
        version_id: &str,
    ) -> impl std::future::Future<Output = AppResult<Option<String>>> + Send;
}
