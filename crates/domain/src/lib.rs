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
