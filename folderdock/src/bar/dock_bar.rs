use crate::components::{
    action_icon_button, dock_folder_tile, drag_grip_handle, symbol_button, SymbolIcon,
};
use crate::explorer::RelativeExplorer;
use crate::registry::{BarEdge, FolderRegistry, WorkingFolder};
use crate::theme::ThemeTokens;
use egui::{RichText, ScrollArea, ViewportCommand};

pub struct DockBar {
    pending_accent: String,
}

impl Default for DockBar {
    fn default() -> Self {
        Self {
            pending_accent: "cobalt".to_string(),
        }
    }
}

impl DockBar {
    pub fn compute_dock_width(folders: &[WorkingFolder], explorer_open: bool) -> f32 {
        let tiles_width: f32 = folders
            .iter()
            .map(|f| (f.label.chars().count() as f32 * 7.2 + 50.0).clamp(88.0, 178.0))
            .sum();
        let gaps = (folders.len().saturating_sub(1) as f32) * 6.0;
        let controls_and_padding = 286.0;
        let base = (tiles_width + gaps + controls_and_padding)
            .clamp(ThemeTokens::DOCK_MIN_WIDTH, ThemeTokens::DOCK_MAX_WIDTH);

        if explorer_open {
            base.max(ThemeTokens::EXPLORER_MIN_WIDTH)
        } else {
            base
        }
    }

    pub fn render(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
        dock_width: f32,
        hide_requested: &mut bool,
    ) {
        let is_left = *registry.edge() == BarEdge::Left;
        let target_size = if is_left {
            egui::vec2(ThemeTokens::DOCK_LEFT_WIDTH, ThemeTokens::DOCK_LEFT_HEIGHT)
        } else {
            egui::vec2(dock_width, ThemeTokens::DOCK_HEIGHT)
        };

        ui.allocate_ui_with_layout(
            target_size,
            egui::Layout::top_down(egui::Align::Min),
            |ui| {
                ThemeTokens::dock_frame().show(ui, |ui| {
                    ui.set_min_size(egui::vec2(
                        target_size.x - 24.0,
                        target_size.y - 20.0,
                    ));
                    if is_left {
                        self.render_vertical_contents(
                            ui,
                            ctx,
                            registry,
                            explorer,
                            hide_requested,
                        );
                    } else {
                        self.render_horizontal_contents(
                            ui,
                            ctx,
                            registry,
                            explorer,
                            dock_width,
                            hide_requested,
                        );
                    }
                });
            },
        );
    }

    fn cycle_edge(edge: &BarEdge) -> BarEdge {
        match edge {
            BarEdge::Top => BarEdge::Bottom,
            BarEdge::Bottom => BarEdge::Left,
            BarEdge::Left => BarEdge::Top,
        }
    }

    fn edge_label(edge: &BarEdge) -> &'static str {
        match edge {
            BarEdge::Top => "Top",
            BarEdge::Bottom => "Bottom",
            BarEdge::Left => "Left",
        }
    }

    fn edge_icon(edge: &BarEdge) -> SymbolIcon {
        match edge {
            BarEdge::Top => SymbolIcon::DockTop,
            BarEdge::Bottom => SymbolIcon::DockBottom,
            BarEdge::Left => SymbolIcon::DockLeft,
        }
    }

    fn render_horizontal_contents(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
        dock_width: f32,
        hide_requested: &mut bool,
    ) {
        ui.horizontal_centered(|ui| {
            ui.set_height(34.0);
            let grip = drag_grip_handle(ui).on_hover_text("Drag dock bar");
            if grip.dragged() {
                ctx.send_viewport_cmd(ViewportCommand::StartDrag);
            }

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

            let max_scroll_w = (dock_width - 286.0).max(110.0);
            ScrollArea::horizontal()
                .max_width(max_scroll_w)
                .max_height(34.0)
                .show(ui, |ui| {
                    ui.horizontal_centered(|ui| {
                        ui.set_height(34.0);
                        if folders.is_empty() {
                            ui.label(
                                RichText::new("Add a folder to start")
                                    .color(ThemeTokens::TEXT_MUTED)
                                    .size(12.0),
                            );
                        }
                        for folder in folders {
                            let accent = ThemeTokens::parse_accent(&folder.accent);
                            let active =
                                explorer.active_folder_id.as_deref() == Some(&folder.id);
                            let resp =
                                dock_folder_tile(ui, &folder.label, accent, active, false)
                                    .on_hover_text(folder.path.to_string_lossy().to_string());

                            if resp.clicked() {
                                explorer.toggle_for_folder(&folder);
                            }

                            resp.context_menu(|ui| {
                                ui.label(
                                    RichText::new(folder.path.to_string_lossy().to_string())
                                        .color(ThemeTokens::TEXT_MUTED)
                                        .size(11.0),
                                );
                                ui.separator();
                                if ui.button("Open in OS Explorer").clicked() {
                                    let _ = open::that(&folder.path);
                                    ui.close_menu();
                                }
                                if ui.button("Open Terminal Here").clicked() {
                                    crate::explorer::fs_scanner::open_terminal_at(&folder.path);
                                    ui.close_menu();
                                }
                                if ui.button("Copy Path").clicked() {
                                    let p = folder.path.to_string_lossy().to_string();
                                    ctx.output_mut(|o| o.copied_text = p);
                                    ui.close_menu();
                                }
                                ui.separator();
                                if ui.button("Move Left").clicked() {
                                    registry.move_folder(&folder.id, -1);
                                    ui.close_menu();
                                }
                                if ui.button("Move Right").clicked() {
                                    registry.move_folder(&folder.id, 1);
                                    ui.close_menu();
                                }
                                if ui.button("Remove").clicked() {
                                    remove_id = Some(folder.id.clone());
                                    ui.close_menu();
                                }
                            });
                        }
                    });
                });

            if let Some(id) = remove_id {
                if explorer.active_folder_id.as_deref() == Some(&id) {
                    explorer.close();
                }
                registry.remove_folder(&id);
            }

            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                if symbol_button(ui, SymbolIcon::Minus, true, 32.0)
                    .on_hover_text("Hide dock to system tray")
                    .clicked()
                {
                    *hide_requested = true;
                }

                if action_icon_button(ui, SymbolIcon::Plus, "Add", true)
                    .on_hover_text("Pin a working folder")
                    .clicked()
                {
                    if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                        let added = registry.add_folder(picked, None, &self.pending_accent);
                        explorer.toggle_for_folder(&added);
                    }
                }

                let current_edge = registry.edge().clone();
                if action_icon_button(
                    ui,
                    Self::edge_icon(&current_edge),
                    Self::edge_label(&current_edge),
                    false,
                )
                .on_hover_text("Switch dock edge (Top / Bottom / Left)")
                .clicked()
                {
                    registry.set_edge(Self::cycle_edge(&current_edge));
                }

                let (sep_rect, _) = ui.allocate_exact_size(egui::vec2(7.0, 20.0), egui::Sense::hover());
                ui.painter().line_segment(
                    [
                        egui::pos2(sep_rect.center().x, sep_rect.top()),
                        egui::pos2(sep_rect.center().x, sep_rect.bottom()),
                    ],
                    egui::Stroke::new(1.0_f32, ThemeTokens::BORDER_SUBTLE),
                );
            });
        });
    }

    fn render_vertical_contents(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
        hide_requested: &mut bool,
    ) {
        ui.vertical(|ui| {
            ui.horizontal(|ui| {
                ui.set_height(34.0);
                let grip = drag_grip_handle(ui).on_hover_text("Drag dock bar");
                if grip.dragged() {
                    ctx.send_viewport_cmd(ViewportCommand::StartDrag);
                }

                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                    if symbol_button(ui, SymbolIcon::Minus, true, 32.0)
                        .on_hover_text("Hide dock to system tray")
                        .clicked()
                    {
                        *hide_requested = true;
                    }
                });
            });

            ui.add_space(4.0);

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

            ScrollArea::vertical()
                .max_height(ThemeTokens::DOCK_LEFT_HEIGHT - 110.0)
                .show(ui, |ui| {
                    if folders.is_empty() {
                        ui.add_space(12.0);
                        ui.label(
                            RichText::new("Add a folder to start")
                                .color(ThemeTokens::TEXT_MUTED)
                                .size(12.0),
                        );
                    }
                    for folder in folders {
                        let accent = ThemeTokens::parse_accent(&folder.accent);
                        let active = explorer.active_folder_id.as_deref() == Some(&folder.id);
                        let resp = dock_folder_tile(ui, &folder.label, accent, active, true)
                            .on_hover_text(folder.path.to_string_lossy().to_string());

                        if resp.clicked() {
                            explorer.toggle_for_folder(&folder);
                        }

                        resp.context_menu(|ui| {
                            if ui.button("Open in OS Explorer").clicked() {
                                let _ = open::that(&folder.path);
                                ui.close_menu();
                            }
                            if ui.button("Open Terminal Here").clicked() {
                                crate::explorer::fs_scanner::open_terminal_at(&folder.path);
                                ui.close_menu();
                            }
                            if ui.button("Copy Path").clicked() {
                                let p = folder.path.to_string_lossy().to_string();
                                ctx.output_mut(|o| o.copied_text = p);
                                ui.close_menu();
                            }
                            ui.separator();
                            if ui.button("Move Up").clicked() {
                                registry.move_folder(&folder.id, -1);
                                ui.close_menu();
                            }
                            if ui.button("Move Down").clicked() {
                                registry.move_folder(&folder.id, 1);
                                ui.close_menu();
                            }
                            if ui.button("Remove").clicked() {
                                remove_id = Some(folder.id.clone());
                                ui.close_menu();
                            }
                        });
                    }
                });

            if let Some(id) = remove_id {
                if explorer.active_folder_id.as_deref() == Some(&id) {
                    explorer.close();
                }
                registry.remove_folder(&id);
            }

            ui.with_layout(egui::Layout::bottom_up(egui::Align::LEFT), |ui| {
                ui.horizontal_centered(|ui| {
                    ui.set_height(34.0);
                    if action_icon_button(ui, SymbolIcon::Plus, "Add", true)
                        .on_hover_text("Pin a working folder")
                        .clicked()
                    {
                        if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                            let added = registry.add_folder(picked, None, &self.pending_accent);
                            explorer.toggle_for_folder(&added);
                        }
                    }

                    let current_edge = registry.edge().clone();
                    if action_icon_button(
                        ui,
                        Self::edge_icon(&current_edge),
                        Self::edge_label(&current_edge),
                        false,
                    )
                    .on_hover_text("Switch dock edge (Top / Bottom / Left)")
                    .clicked()
                    {
                        registry.set_edge(Self::cycle_edge(&current_edge));
                    }
                });
            });
        });
    }
}
