-- 0002_document_versions.sql
-- Minimal document version snapshots (M2 foundation).

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS document_versions (
  id TEXT PRIMARY KEY NOT NULL,
  document_id TEXT NOT NULL,
  version_no INTEGER NOT NULL,
  title TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
  UNIQUE(document_id, version_no)
);

CREATE INDEX IF NOT EXISTS idx_document_versions_document_id ON document_versions(document_id, version_no DESC);
CREATE INDEX IF NOT EXISTS idx_document_versions_created_at ON document_versions(created_at);
