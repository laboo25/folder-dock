#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod bar;
mod components;
mod explorer;
mod registry;
mod theme;
mod version;

use bar::DockBar;
use eframe::egui;
use explorer::RelativeExplorer;
use registry::FolderRegistry;
use theme::ThemeTokens;

struct FolderDockApp {
    registry: FolderRegistry,
    dock_bar: DockBar,
    explorer: RelativeExplorer,
    style_initialized: bool,
}

impl FolderDockApp {
    fn new(_cc: &eframe::CreationContext<'_>) -> Self {
        Self {
            registry: FolderRegistry::load(),
            dock_bar: DockBar::default(),
            explorer: RelativeExplorer::default(),
            style_initialized: false,
        }
    }
}

impl eframe::App for FolderDockApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if !self.style_initialized {
            ThemeTokens::apply_global_style(ctx);
            self.style_initialized = true;
        }

        self.dock_bar
            .render(ctx, &mut self.registry, &mut self.explorer);

        egui::CentralPanel::default().show(ctx, |_ui| {});

        self.explorer.render(ctx);
    }
}

fn load_app_icon() -> egui::IconData {
    egui::IconData {
        rgba: include_bytes!("../assets/icon.rgba").to_vec(),
        width: 64,
        height: 64,
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_icon(std::sync::Arc::new(load_app_icon()))
            .with_inner_size([1120.0, 620.0])
            .with_min_inner_size([640.0, 420.0])
            .with_title(format!(
                "{} {}",
                version::APP_NAME,
                version::display_version()
            )),
        ..Default::default()
    };

    eframe::run_native(
        version::APP_NAME,
        options,
        Box::new(|cc| Ok(Box::new(FolderDockApp::new(cc)))),
    )
}
