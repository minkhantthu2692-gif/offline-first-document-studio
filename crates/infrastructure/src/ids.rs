use studio_shared::{AppError, AppResult};
use time::format_description::well_known::Rfc3339;
use time::OffsetDateTime;

pub fn new_id() -> String {
    ulid::Ulid::new().to_string()
}

pub fn now_utc_rfc3339() -> AppResult<String> {
    OffsetDateTime::now_utc()
        .format(&Rfc3339)
        .map_err(|e| AppError::internal(format!("failed to format timestamp: {e}")))
}
