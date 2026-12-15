#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod bar;
mod components;
mod explorer;
mod registry;
mod theme;
mod tray;
mod version;

use bar::DockBar;
use eframe::egui;
use explorer::RelativeExplorer;
use registry::{BarEdge, FolderRegistry, WorkingFolder};
use theme::ThemeTokens;
use tray::{TrayAction, TrayController};

struct FolderDockApp {
    registry: FolderRegistry,
    dock_bar: DockBar,
    explorer: RelativeExplorer,
    tray: TrayController,
    style_initialized: bool,
    dock_visible: bool,
    last_edge: BarEdge,
    last_size: egui::Vec2,
    positioned_once: bool,
}

impl FolderDockApp {
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let registry = FolderRegistry::load();
        let last_edge = registry.edge().clone();
        let initial_size = Self::compute_window_size(&last_edge, registry.folders(), false);
        let tray = TrayController::init(&cc.egui_ctx);

        Self {
            registry,
            dock_bar: DockBar::default(),
            explorer: RelativeExplorer::default(),
            tray,
            style_initialized: false,
            dock_visible: true,
            last_edge,
            last_size: initial_size,
            positioned_once: false,
        }
    }

    fn compute_window_size(
        edge: &BarEdge,
        folders: &[WorkingFolder],
        explorer_open: bool,
    ) -> egui::Vec2 {
        match edge {
            BarEdge::Top | BarEdge::Bottom => {
                let w = DockBar::compute_dock_width(folders, explorer_open);
                let h = if explorer_open {
                    ThemeTokens::DOCK_HEIGHT + ThemeTokens::DOCK_GAP + ThemeTokens::EXPLORER_HEIGHT
                } else {
                    ThemeTokens::DOCK_HEIGHT
                };
                egui::vec2(w, h)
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
                (monitor.y - size.y - 54.0).max(14.0),
            ),
            BarEdge::Left => egui::pos2(14.0, ((monitor.y - size.y) * 0.5).max(14.0)),
        }
    }

    fn sync_viewport_geometry(&mut self, ctx: &egui::Context, target_size: egui::Vec2) {
        let edge = self.registry.edge().clone();
        let monitor = ctx
            .input(|i| i.viewport().monitor_size)
            .unwrap_or(egui::vec2(1366.0, 768.0));

        if !self.positioned_once || edge != self.last_edge {
            let pos = Self::compute_dock_position(&edge, target_size, monitor);
            ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(pos));
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(target_size));
            self.positioned_once = true;
            self.last_edge = edge;
            self.last_size = target_size;
            return;
        }

        if (target_size.x - self.last_size.x).abs() > 0.5
            || (target_size.y - self.last_size.y).abs() > 0.5
        {
            if let Some(outer) = ctx.input(|i| i.viewport().outer_rect) {
                let mut next_x = outer.left();
                let mut next_y = outer.top();

                if edge == BarEdge::Top || edge == BarEdge::Bottom {
                    next_x = (outer.left() - (target_size.x - self.last_size.x) * 0.5).max(12.0);
                }
                if edge == BarEdge::Bottom {
                    next_y = (outer.top() - (target_size.y - self.last_size.y)).max(12.0);
                }

                ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(egui::pos2(
                    next_x, next_y,
                )));
            }
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(target_size));
            self.last_size = target_size;
        }
    }

    fn hide_dock(&mut self, ctx: &egui::Context) {
        self.dock_visible = false;
        self.explorer.close();
        // Park tiny 1x1 transparent window offscreen instead of SW_HIDE so Win32 repaint/tray events never freeze
        ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(egui::vec2(1.0, 1.0)));
        ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(egui::pos2(
            -32000.0, -32000.0,
        )));
    }

    fn show_dock(&mut self, ctx: &egui::Context) {
        self.dock_visible = true;
        self.positioned_once = false;
        let edge = self.registry.edge().clone();
        let target_size =
            Self::compute_window_size(&edge, self.registry.folders(), self.explorer.is_open());
        self.sync_viewport_geometry(ctx, target_size);
        ctx.send_viewport_cmd(egui::ViewportCommand::Visible(true));
        ctx.send_viewport_cmd(egui::ViewportCommand::Focus);
    }

    fn handle_tray_events(&mut self, ctx: &egui::Context) {
        for action in self.tray.poll_actions() {
            match action {
                TrayAction::ToggleVisibility => {
                    if self.dock_visible {
                        self.hide_dock(ctx);
                    } else {
                        self.show_dock(ctx);
                    }
                }
                TrayAction::AddFolder => {
                    if !self.dock_visible {
                        self.show_dock(ctx);
                    }
                    if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                        let added = self.registry.add_folder(picked, None, "cobalt");
                        self.explorer.toggle_for_folder(&added);
                    }
                }
                TrayAction::CycleEdge => {
                    let next = match self.registry.edge() {
                        BarEdge::Top => BarEdge::Bottom,
                        BarEdge::Bottom => BarEdge::Left,
                        BarEdge::Left => BarEdge::Top,
                    };
                    self.registry.set_edge(next);
                    if !self.dock_visible {
                        self.show_dock(ctx);
                    }
                }
                TrayAction::Quit => {
                    let _ = self.registry.save();
                    TrayController::clear_tray();
                    ctx.send_viewport_cmd(egui::ViewportCommand::Close);
                }
            }
        }
    }
}

impl eframe::App for FolderDockApp {
    fn clear_color(&self, _visuals: &egui::Visuals) -> [f32; 4] {
        [0.0, 0.0, 0.0, 0.0]
    }

    fn on_exit(&mut self, _gl: Option<&eframe::glow::Context>) {
        let _ = self.registry.save();
        TrayController::clear_tray();
    }

    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if !self.style_initialized {
            ThemeTokens::apply_global_style(ctx);
            self.style_initialized = true;
        }

        self.handle_tray_events(ctx);

        if !self.dock_visible {
            egui::CentralPanel::default()
                .frame(egui::Frame::none().fill(egui::Color32::TRANSPARENT))
                .show(ctx, |_| {});
            ctx.request_repaint_after(std::time::Duration::from_millis(250));
            return;
        }

        let edge = self.registry.edge().clone();
        let explorer_open = self.explorer.is_open();
        let dock_width = DockBar::compute_dock_width(self.registry.folders(), explorer_open);
        let target_size = Self::compute_window_size(&edge, self.registry.folders(), explorer_open);
        self.sync_viewport_geometry(ctx, target_size);

        let mut hide_requested = false;

        egui::CentralPanel::default()
            .frame(egui::Frame::none().fill(egui::Color32::TRANSPARENT))
            .show(ctx, |ui| {
                ui.spacing_mut().item_spacing = egui::vec2(0.0, 0.0);
                match edge {
                    BarEdge::Top => {
                        self.dock_bar.render(
                            ui,
                            ctx,
                            &mut self.registry,
                            &mut self.explorer,
                            dock_width,
                            &mut hide_requested,
                        );
                        if explorer_open {
                            ui.add_space(ThemeTokens::DOCK_GAP);
                            self.explorer.render(ui, ctx, &mut self.registry, &edge, dock_width);
                        }
                    }
                    BarEdge::Bottom => {
                        if explorer_open {
                            self.explorer.render(ui, ctx, &mut self.registry, &edge, dock_width);
                            ui.add_space(ThemeTokens::DOCK_GAP);
                        }
                        self.dock_bar.render(
                            ui,
                            ctx,
                            &mut self.registry,
                            &mut self.explorer,
                            dock_width,
                            &mut hide_requested,
                        );
                    }
                    BarEdge::Left => {
                        ui.horizontal_top(|ui| {
                            self.dock_bar.render(
                                ui,
                                ctx,
                                &mut self.registry,
                                &mut self.explorer,
                                dock_width,
                                &mut hide_requested,
                            );
                            if explorer_open {
                                ui.add_space(ThemeTokens::DOCK_GAP);
                                self.explorer.render(ui, ctx, &mut self.registry, &edge, dock_width);
                            }
                        });
                    }
                }
            });

        if hide_requested {
            self.hide_dock(ctx);
        }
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
    let initial_size = FolderDockApp::compute_window_size(
        initial_registry.edge(),
        initial_registry.folders(),
        false,
    );

    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_icon(std::sync::Arc::new(load_app_icon()))
            .with_decorations(false)
            .with_transparent(true)
            .with_resizable(false)
            .with_taskbar(false)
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
