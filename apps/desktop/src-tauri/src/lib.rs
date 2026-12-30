use studio_domain::HealthStatus;
use studio_shared::AppError;

/// Thin Tauri command: validates/translates boundary and delegates to application use case.
#[tauri::command]
fn get_health() -> Result<HealthStatus, AppError> {
    studio_application::get_health()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    studio_infrastructure::init_logging();

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_health])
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
