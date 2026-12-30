//! Domain layer: entities, value objects, invariants.
//!
//! This layer must not depend on Tauri, SQLx, HTTP clients, or UI frameworks.

use serde::{Deserialize, Serialize};

/// Basic application health status used by the bootstrap shell.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct HealthStatus {
    pub status: String,
    pub app_name: String,
    pub version: String,
}

impl HealthStatus {
    pub fn ok() -> Self {
        Self {
            status: "ok".to_string(),
            app_name: "Offline-First Document Studio".to_string(),
            version: env!("CARGO_PKG_VERSION").to_string(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Project {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub created_at: String,
    pub updated_at: String,
    pub archived_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Document {
    pub id: String,
    pub project_id: String,
    pub title: String,
    pub source_path: Option<String>,
    pub source_mime: Option<String>,
    pub content_markdown: String,
    pub created_at: String,
    pub updated_at: String,
    pub deleted_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct DocumentVersion {
    pub id: String,
    pub document_id: String,
    pub version_no: i64,
    pub title: String,
    pub created_at: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_status_is_ok() {
        let health = HealthStatus::ok();
        assert_eq!(health.status, "ok");
        assert_eq!(health.app_name, "Offline-First Document Studio");
        assert!(!health.version.is_empty());
    }
}
