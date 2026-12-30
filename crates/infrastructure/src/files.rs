use std::fs;
use std::path::Path;

use studio_shared::{AppError, AppResult};

const MAX_IMPORT_BYTES: u64 = 10 * 1024 * 1024; // 10 MB MVP limit

pub fn read_markdown_file(path: &str) -> AppResult<(String, String)> {
    let p = Path::new(path);
    let ext = p.extension().and_then(|s| s.to_str()).unwrap_or("").to_lowercase();
    if ext != "md" && ext != "markdown" {
        return Err(AppError::validation("only .md/.markdown files are supported in this slice"));
    }
    let meta = fs::metadata(p)
        .map_err(|e| AppError::internal(format!("failed to read file metadata: {e}")))?;
    if meta.len() > MAX_IMPORT_BYTES {
        return Err(AppError::validation("markdown file is too large for this import slice"));
    }
    let content = fs::read_to_string(p)
        .map_err(|e| AppError::internal(format!("failed to read markdown file: {e}")))?;
    let title = p
        .file_stem()
        .and_then(|s| s.to_str())
        .filter(|s| !s.trim().is_empty())
        .unwrap_or("Imported document")
        .to_string();
    Ok((title, content))
}

pub fn export_markdown_file(path: &str, content: &str, overwrite: bool) -> AppResult<()> {
    let p = Path::new(path);
    if let Some(parent) = p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| {
                AppError::internal(format!("failed to create export directory: {e}"))
            })?;
        }
    }
    if p.exists() && !overwrite {
        return Err(AppError::validation("target file already exists; choose a new file"));
    }
    let tmp = p.with_extension("md.tmp");
    fs::write(&tmp, content)
        .map_err(|e| AppError::internal(format!("failed to write export temp file: {e}")))?;
    fs::rename(&tmp, p)
        .map_err(|e| AppError::internal(format!("failed to finalize export file: {e}")))?;
    Ok(())
}
