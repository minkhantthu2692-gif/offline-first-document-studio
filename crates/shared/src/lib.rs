//! Shared primitives used across workspace crates.

use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Application-level error code safe to expose across the Tauri boundary.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    Internal,
    Validation,
    NotFound,
    Unsupported,
}

/// Structured error shape for command/use-case boundaries.
#[derive(Debug, Clone, Error, Serialize, Deserialize, PartialEq, Eq)]
#[error("{message}")]
pub struct AppError {
    pub code: ErrorCode,
    pub message: String,
}

impl AppError {
    pub fn internal(message: impl Into<String>) -> Self {
        Self { code: ErrorCode::Internal, message: message.into() }
    }

    pub fn validation(message: impl Into<String>) -> Self {
        Self { code: ErrorCode::Validation, message: message.into() }
    }

    pub fn not_found(message: impl Into<String>) -> Self {
        Self { code: ErrorCode::NotFound, message: message.into() }
    }

    pub fn unsupported(message: impl Into<String>) -> Self {
        Self { code: ErrorCode::Unsupported, message: message.into() }
    }
}

pub type AppResult<T> = Result<T, AppError>;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_error_preserves_code_and_message() {
        let err = AppError::validation("bad input");
        assert_eq!(err.code, ErrorCode::Validation);
        assert_eq!(err.message, "bad input");
        assert_eq!(err.to_string(), "bad input");
    }
}
