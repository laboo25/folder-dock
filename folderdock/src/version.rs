pub const APP_NAME: &str = "FolderDock";
pub const APP_VERSION: &str = env!("CARGO_PKG_VERSION");
pub const APP_STAGE: &str = "Alpha";

pub fn display_version() -> String {
    format!("v{} ({})", APP_VERSION, APP_STAGE)
}
