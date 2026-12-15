use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum BarEdge {
    Top,
    Bottom,
    Left,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorkingFolder {
    pub id: String,
    pub label: String,
    pub path: PathBuf,
    pub accent: String,
    pub pinned_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegistryStore {
    pub version: String,
    pub edge: BarEdge,
    pub folders: Vec<WorkingFolder>,
}

impl Default for RegistryStore {
    fn default() -> Self {
        Self {
            version: crate::version::APP_VERSION.to_string(),
            edge: BarEdge::Top,
            folders: Vec::new(),
        }
    }
}

pub struct FolderRegistry {
    store: RegistryStore,
    config_path: PathBuf,
}

impl FolderRegistry {
    fn resolve_config_dir() -> PathBuf {
        if let Ok(exe_path) = std::env::current_exe() {
            if let Some(exe_dir) = exe_path.parent() {
                let exe_name = exe_path
                    .file_name()
                    .map(|n| n.to_string_lossy().to_lowercase())
                    .unwrap_or_default();
                let portable_flag = exe_dir.join("folderdock.portable");
                let portable_data = exe_dir.join("folderdock-data");

                if exe_name.contains("portable") || portable_flag.exists() || portable_data.exists() {
                    return portable_data;
                }
            }
        }

        dirs::config_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("folderdock")
    }

    pub fn load() -> Self {
        let config_dir = Self::resolve_config_dir();
        let config_path = config_dir.join("registry.json");

        let mut store = if config_path.exists() {
            fs::read_to_string(&config_path)
                .ok()
                .and_then(|raw| serde_json::from_str::<RegistryStore>(&raw).ok())
                .unwrap_or_default()
        } else {
            RegistryStore::default()
        };

        store.version = crate::version::APP_VERSION.to_string();

        // Seed helpful initial working folder if registry is brand new
        if store.folders.is_empty() {
            if let Some(home) = dirs::home_dir() {
                store.folders.push(WorkingFolder {
                    id: "home-root".to_string(),
                    label: "Home".to_string(),
                    path: home,
                    accent: "cobalt".to_string(),
                    pinned_at: chrono::Utc::now().timestamp(),
                });
            }
        }

        let registry = Self { store, config_path };
        let _ = registry.save();
        registry
    }

    pub fn save(&self) -> std::io::Result<()> {
        if let Some(parent) = self.config_path.parent() {
            fs::create_dir_all(parent)?;
        }
        let json = serde_json::to_string_pretty(&self.store)?;
        fs::write(&self.config_path, json)
    }

    pub fn folders(&self) -> &[WorkingFolder] {
        &self.store.folders
    }

    pub fn edge(&self) -> &BarEdge {
        &self.store.edge
    }

    pub fn set_edge(&mut self, edge: BarEdge) {
        self.store.edge = edge;
        let _ = self.save();
    }

    pub fn add_folder(&mut self, path: PathBuf, label: Option<String>, accent: &str) -> WorkingFolder {
        let folder_name = label.unwrap_or_else(|| {
            path.file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_else(|| path.to_string_lossy().to_string())
        });

        let item = WorkingFolder {
            id: format!("fld-{}", chrono::Utc::now().timestamp_millis()),
            label: folder_name,
            path,
            accent: accent.to_string(),
            pinned_at: chrono::Utc::now().timestamp(),
        };
        self.store.folders.push(item.clone());
        let _ = self.save();
        item
    }

    pub fn remove_folder(&mut self, id: &str) {
        self.store.folders.retain(|f| f.id != id);
        let _ = self.save();
    }

    pub fn move_folder(&mut self, id: &str, delta: isize) {
        if let Some(idx) = self.store.folders.iter().position(|f| f.id == id) {
            let target = (idx as isize + delta).clamp(0, self.store.folders.len().saturating_sub(1) as isize) as usize;
            if target != idx {
                let item = self.store.folders.remove(idx);
                self.store.folders.insert(target, item);
                let _ = self.save();
            }
        }
    }

    pub fn find_by_id(&self, id: &str) -> Option<&WorkingFolder> {
        self.store.folders.iter().find(|f| f.id == id)
    }

    pub fn exists_on_disk(path: &Path) -> bool {
        path.exists() && path.is_dir()
    }
}
