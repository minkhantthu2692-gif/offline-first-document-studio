import { invoke } from "@tauri-apps/api/core";

export type HealthStatus = {
  status: string;
  app_name: string;
  version: string;
};

export type Project = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
};

export type Document = {
  id: string;
  project_id: string;
  title: string;
  source_path: string | null;
  source_mime: string | null;
  content_markdown: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export async function getHealth(): Promise<HealthStatus> {
  return invoke<HealthStatus>("get_health");
}

export async function listProjects(): Promise<Project[]> {
  return invoke<Project[]>("list_projects_command");
}

export async function createProject(name: string, description?: string): Promise<Project> {
  return invoke<Project>("create_project_command", {
    request: { name, description: description ?? null },
  });
}

export async function listDocuments(projectId: string): Promise<Document[]> {
  return invoke<Document[]>("list_documents_command", { projectId });
}

export async function createDocument(
  projectId: string,
  title: string,
  contentMarkdown = "",
): Promise<Document> {
  return invoke<Document>("create_document_command", {
    request: { projectId, title, contentMarkdown },
  });
}

export async function getDocument(documentId: string): Promise<Document | null> {
  return invoke<Document | null>("get_document_command", { documentId });
}

export async function updateDocumentContent(
  documentId: string,
  contentMarkdown: string,
): Promise<Document> {
  return invoke<Document>("update_document_content_command", {
    request: { documentId, contentMarkdown },
  });
}

export async function importMarkdown(projectId: string, sourcePath: string): Promise<Document> {
  return invoke<Document>("import_markdown_command", { request: { projectId, sourcePath } });
}

export async function exportMarkdown(documentId: string, targetPath: string): Promise<void> {
  return invoke<void>("export_markdown_command", { request: { documentId, targetPath } });
}

export async function deleteDocument(documentId: string): Promise<void> {
  return invoke<void>("delete_document_command", { documentId });
}

export async function renameDocument(documentId: string, title: string): Promise<Document> {
  return invoke<Document>("rename_document_command", { request: { documentId, title } });
}

export type DocumentVersion = {
  id: string;
  document_id: string;
  version_no: number;
  title: string;
  created_at: string;
};

export async function countDocumentVersions(documentId: string): Promise<number> {
  return invoke<number>("count_document_versions_command", { documentId });
}

export async function listDocumentVersions(documentId: string, limit = 20): Promise<DocumentVersion[]> {
  return invoke<DocumentVersion[]>("list_document_versions_command", { documentId, limit });
}

export async function restoreDocumentVersion(documentId: string, versionId: string): Promise<Document> {
  return invoke<Document>("restore_document_version_command", { request: { documentId, versionId } });
}
