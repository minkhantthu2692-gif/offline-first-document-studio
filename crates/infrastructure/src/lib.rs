//! Infrastructure layer: concrete adapters (filesystem, SQLite, keychain, providers).
//!
//! Bootstrap/M1 slice provides safe structured logging initialization and SQLite bootstrap.

pub mod db;
pub mod files;
pub mod ids;
pub mod repositories;

use tracing_subscriber::EnvFilter;

/// Initializes structured logging for the desktop app.
///
/// Uses `RUST_LOG` when set; defaults to `info` for this app's crates.
/// Does not log secrets or document contents.
pub fn init_logging() {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,studio=debug,tauri=warn"));

    let _ = tracing_subscriber::fmt().with_env_filter(filter).with_target(true).try_init();
}

#[cfg(test)]
mod tests {
    #[test]
    fn logging_init_is_callable() {
        // Calling twice must not panic (try_init ignores subsequent calls).
        super::init_logging();
        super::init_logging();
    }
}
