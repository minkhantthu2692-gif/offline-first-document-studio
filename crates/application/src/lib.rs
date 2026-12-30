//! Application layer: use cases and orchestration.
//!
//! Depends inward on domain/shared. No Tauri/SQLx/HTTP/UI dependencies.

use studio_domain::HealthStatus;
use studio_shared::AppResult;

/// Returns a basic health status for bootstrap/smoke checks.
pub fn get_health() -> AppResult<HealthStatus> {
    tracing::debug!("health check requested");
    Ok(HealthStatus::ok())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn get_health_returns_ok() {
        let health = get_health().expect("health should be available");
        assert_eq!(health.status, "ok");
    }
}
