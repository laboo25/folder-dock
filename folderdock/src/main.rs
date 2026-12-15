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
use registry::{BarEdge, FolderRegistry};
use theme::ThemeTokens;

struct FolderDockApp {
    registry: FolderRegistry,
    dock_bar: DockBar,
    explorer: RelativeExplorer,
    style_initialized: bool,
    last_edge: BarEdge,
    last_explorer_open: bool,
    positioned_once: bool,
}

impl FolderDockApp {
    fn new(_cc: &eframe::CreationContext<'_>) -> Self {
        let registry = FolderRegistry::load();
        let last_edge = registry.edge().clone();
        Self {
            registry,
            dock_bar: DockBar::default(),
            explorer: RelativeExplorer::default(),
            style_initialized: false,
            last_edge,
            last_explorer_open: false,
            positioned_once: false,
        }
    }

    fn compute_window_size(edge: &BarEdge, explorer_open: bool) -> egui::Vec2 {
        match edge {
            BarEdge::Top | BarEdge::Bottom => {
                let h = if explorer_open {
                    ThemeTokens::DOCK_HEIGHT + ThemeTokens::DOCK_GAP + ThemeTokens::EXPLORER_HEIGHT
                } else {
                    ThemeTokens::DOCK_HEIGHT
                };
                egui::vec2(ThemeTokens::DOCK_WIDTH, h)
            }
            BarEdge::Left => {
                let w = if explorer_open {
                    ThemeTokens::DOCK_LEFT_WIDTH
                        + ThemeTokens::DOCK_GAP
                        + ThemeTokens::EXPLORER_LEFT_WIDTH
                } else {
                    ThemeTokens::DOCK_LEFT_WIDTH
                };
                egui::vec2(w, ThemeTokens::DOCK_LEFT_HEIGHT)
            }
        }
    }

    fn compute_dock_position(edge: &BarEdge, size: egui::Vec2, monitor: egui::Vec2) -> egui::Pos2 {
        match edge {
            BarEdge::Top => egui::pos2(((monitor.x - size.x) * 0.5).max(12.0), 14.0),
            BarEdge::Bottom => egui::pos2(
                ((monitor.x - size.x) * 0.5).max(12.0),
                (monitor.y - size.y - 52.0).max(14.0),
            ),
            BarEdge::Left => egui::pos2(14.0, ((monitor.y - size.y) * 0.5).max(14.0)),
        }
    }

    fn sync_viewport_geometry(&mut self, ctx: &egui::Context) {
        let edge = self.registry.edge().clone();
        let explorer_open = self.explorer.is_open();
        let target_size = Self::compute_window_size(&edge, explorer_open);

        let monitor = ctx
            .input(|i| i.viewport().monitor_size)
            .unwrap_or(egui::vec2(1366.0, 768.0));

        if !self.positioned_once || edge != self.last_edge {
            let pos = Self::compute_dock_position(&edge, target_size, monitor);
            ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(pos));
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(target_size));
            self.positioned_once = true;
            self.last_edge = edge;
            self.last_explorer_open = explorer_open;
            return;
        }

        if explorer_open != self.last_explorer_open {
            // Keep bottom dock pinned in place when expanding/collapsing upward
            if edge == BarEdge::Bottom {
                if let Some(outer) = ctx.input(|i| i.viewport().outer_rect) {
                    let delta = ThemeTokens::EXPLORER_HEIGHT + ThemeTokens::DOCK_GAP;
                    let next_y = if explorer_open {
                        (outer.top() - delta).max(12.0)
                    } else {
                        outer.top() + delta
                    };
                    ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(egui::pos2(
                        outer.left(),
                        next_y,
                    )));
                }
            }
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(target_size));
            self.last_explorer_open = explorer_open;
        }
    }
}

impl eframe::App for FolderDockApp {
    fn clear_color(&self, _visuals: &egui::Visuals) -> [f32; 4] {
        [0.0, 0.0, 0.0, 0.0]
    }

    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if !self.style_initialized {
            ThemeTokens::apply_global_style(ctx);
            self.style_initialized = true;
        }

        self.sync_viewport_geometry(ctx);

        let edge = self.registry.edge().clone();
        let explorer_open = self.explorer.is_open();

        egui::CentralPanel::default()
            .frame(egui::Frame::none().fill(egui::Color32::TRANSPARENT))
            .show(ctx, |ui| {
                ui.spacing_mut().item_spacing = egui::vec2(0.0, 0.0);
                match edge {
                    BarEdge::Top => {
                        self.dock_bar
                            .render(ui, ctx, &mut self.registry, &mut self.explorer);
                        if explorer_open {
                            ui.add_space(ThemeTokens::DOCK_GAP);
                            self.explorer.render(ui, ctx, &edge);
                        }
                    }
                    BarEdge::Bottom => {
                        if explorer_open {
                            self.explorer.render(ui, ctx, &edge);
                            ui.add_space(ThemeTokens::DOCK_GAP);
                        }
                        self.dock_bar
                            .render(ui, ctx, &mut self.registry, &mut self.explorer);
                    }
                    BarEdge::Left => {
                        ui.horizontal_top(|ui| {
                            self.dock_bar
                                .render(ui, ctx, &mut self.registry, &mut self.explorer);
                            if explorer_open {
                                ui.add_space(ThemeTokens::DOCK_GAP);
                                self.explorer.render(ui, ctx, &edge);
                            }
                        });
                    }
                }
            });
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
    let initial_registry = FolderRegistry::load();
    let initial_size = FolderDockApp::compute_window_size(initial_registry.edge(), false);

    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_icon(std::sync::Arc::new(load_app_icon()))
            .with_decorations(false)
            .with_transparent(true)
            .with_resizable(false)
            .with_window_level(egui::WindowLevel::AlwaysOnTop)
            .with_inner_size([initial_size.x, initial_size.y])
            .with_position([260.0, 14.0])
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
