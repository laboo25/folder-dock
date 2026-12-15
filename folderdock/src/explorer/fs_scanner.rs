use chrono::{DateTime, Local};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SortField {
    Name,
    Size,
    Modified,
}

#[derive(Debug, Clone)]
pub struct FsEntry {
    pub name: String,
    pub path: PathBuf,
    pub is_dir: bool,
    pub size_bytes: u64,
    pub modified_label: String,
    pub modified_ts: i64,
    pub extension: String,
}

pub fn scan_directory(
    dir: &Path,
    query: &str,
    sort: &SortField,
    show_hidden: bool,
) -> Result<Vec<FsEntry>, String> {
    let read_dir = fs::read_dir(dir).map_err(|e| format!("Unable to open folder: {}", e))?;
    let needle = query.trim().to_lowercase();
    let mut entries = Vec::new();

    for entry in read_dir.flatten() {
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();

        if !show_hidden && name.starts_with('.') {
            continue;
        }

        if !needle.is_empty() && !name.to_lowercase().contains(&needle) {
            continue;
        }

        let meta = entry.metadata().ok();
        let is_dir = meta.as_ref().map(|m| m.is_dir()).unwrap_or(false);
        let size_bytes = if is_dir {
            0
        } else {
            meta.as_ref().map(|m| m.len()).unwrap_or(0)
        };

        let (modified_ts, modified_label) = meta
            .and_then(|m| m.modified().ok())
            .map(|sys_time| {
                let dt: DateTime<Local> = sys_time.into();
                (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string())
            })
            .unwrap_or((0, "--".to_string()));

        let extension = if is_dir {
            String::new()
        } else {
            path.extension()
                .map(|e| e.to_string_lossy().to_lowercase())
                .unwrap_or_default()
        };

        entries.push(FsEntry {
            name,
            path,
            is_dir,
            size_bytes,
            modified_label,
            modified_ts,
            extension,
        });
    }

    // Always list directories before files, then apply chosen sort field
    entries.sort_by(|a, b| match (a.is_dir, b.is_dir) {
        (true, false) => std::cmp::Ordering::Less,
        (false, true) => std::cmp::Ordering::Greater,
        _ => match sort {
            SortField::Name => a.name.to_lowercase().cmp(&b.name.to_lowercase()),
            SortField::Size => b.size_bytes.cmp(&a.size_bytes),
            SortField::Modified => b.modified_ts.cmp(&a.modified_ts),
        },
    });

    Ok(entries)
}

pub fn format_bytes(bytes: u64) -> String {
    const KB: u64 = 1024;
    const MB: u64 = KB * 1024;
    const GB: u64 = MB * 1024;
    if bytes >= GB {
        format!("{:.1} GB", bytes as f64 / GB as f64)
    } else if bytes >= MB {
        format!("{:.1} MB", bytes as f64 / MB as f64)
    } else if bytes >= KB {
        format!("{:.1} KB", bytes as f64 / KB as f64)
    } else {
        format!("{} B", bytes)
    }
}

pub fn open_terminal_at(path: &Path) {
    #[cfg(target_os = "windows")]
    {
        let _ = std::process::Command::new("cmd")
            .args(["/C", "start", "cmd", "/K"])
            .current_dir(path)
            .spawn();
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = open::that(path);
    }
}
