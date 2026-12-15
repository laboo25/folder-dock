use crate::components::{action_button, icon_badge_button};
use crate::explorer::RelativeExplorer;
use crate::registry::{BarEdge, FolderRegistry};
use crate::theme::ThemeTokens;
use crate::version;
use egui::{RichText, ScrollArea, Sense, ViewportCommand};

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
    pub fn render(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        let is_left = *registry.edge() == BarEdge::Left;
        let target_size = if is_left {
            egui::vec2(ThemeTokens::DOCK_LEFT_WIDTH, ThemeTokens::DOCK_LEFT_HEIGHT)
        } else {
            egui::vec2(ThemeTokens::DOCK_WIDTH, ThemeTokens::DOCK_HEIGHT)
        };

        ui.allocate_ui_with_layout(
            target_size,
            egui::Layout::top_down(egui::Align::Min),
            |ui| {
                ThemeTokens::dock_frame().show(ui, |ui| {
                    ui.set_min_size(egui::vec2(
                        target_size.x - 24.0,
                        target_size.y - 16.0,
                    ));
                    if is_left {
                        self.render_vertical_contents(ui, ctx, registry, explorer);
                    } else {
                        self.render_horizontal_contents(ui, ctx, registry, explorer);
                    }
                });
            },
        );
    }

    fn render_drag_handle(&self, ui: &mut egui::Ui, ctx: &egui::Context) {
        let grip = ui.add(
            egui::Label::new(
                RichText::new(format!(":: {}", version::APP_NAME))
                    .color(ThemeTokens::TEXT_PRIMARY)
                    .strong()
                    .size(13.0),
            )
            .sense(Sense::drag()),
        );
        if grip.hovered() {
            ui.ctx().set_cursor_icon(egui::CursorIcon::Grab);
        }
        if grip.dragged() {
            ctx.send_viewport_cmd(ViewportCommand::StartDrag);
        }
        ui.label(
            RichText::new(format!("v{}", version::APP_VERSION))
                .color(ThemeTokens::TEXT_MUTED)
                .monospace()
                .size(11.0),
        );
    }

    fn render_horizontal_contents(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        ui.horizontal_centered(|ui| {
            self.render_drag_handle(ui, ctx);
            ui.separator();

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

            ScrollArea::horizontal()
                .max_width((ThemeTokens::DOCK_WIDTH - 360.0).max(240.0))
                .show(ui, |ui| {
                    ui.horizontal(|ui| {
                        for folder in folders {
                            let accent = ThemeTokens::parse_accent(&folder.accent);
                            let active = explorer.active_folder_id.as_deref() == Some(&folder.id);
                            let resp = icon_badge_button(ui, &folder.label, accent, active);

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
                if ui
                    .add(
                        egui::Button::new(
                            RichText::new("×").color(ThemeTokens::TEXT_MUTED).size(14.0),
                        )
                        .frame(false),
                    )
                    .on_hover_text("Quit FolderDock")
                    .clicked()
                {
                    ctx.send_viewport_cmd(ViewportCommand::Close);
                }

                if action_button(ui, "+ Folder", true).clicked() {
                    if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                        let added = registry.add_folder(picked, None, &self.pending_accent);
                        explorer.toggle_for_folder(&added);
                    }
                }

                egui::ComboBox::from_id_salt("bar_edge_select")
                    .width(68.0)
                    .selected_text(match registry.edge() {
                        BarEdge::Top => "Top",
                        BarEdge::Bottom => "Bottom",
                        BarEdge::Left => "Left",
                    })
                    .show_ui(ui, |ui| {
                        if ui.selectable_label(*registry.edge() == BarEdge::Top, "Top").clicked() {
                            registry.set_edge(BarEdge::Top);
                        }
                        if ui.selectable_label(*registry.edge() == BarEdge::Bottom, "Bottom").clicked() {
                            registry.set_edge(BarEdge::Bottom);
                        }
                        if ui.selectable_label(*registry.edge() == BarEdge::Left, "Left").clicked() {
                            registry.set_edge(BarEdge::Left);
                        }
                    });
            });
        });
    }

    fn render_vertical_contents(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        ui.vertical(|ui| {
            ui.horizontal(|ui| {
                self.render_drag_handle(ui, ctx);
                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                    if ui
                        .add(
                            egui::Button::new(
                                RichText::new("×").color(ThemeTokens::TEXT_MUTED).size(14.0),
                            )
                            .frame(false),
                        )
                        .on_hover_text("Quit FolderDock")
                        .clicked()
                    {
                        ctx.send_viewport_cmd(ViewportCommand::Close);
                    }
                });
            });

            ui.separator();

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

            ScrollArea::vertical()
                .max_height(ThemeTokens::DOCK_LEFT_HEIGHT - 120.0)
                .show(ui, |ui| {
                    for folder in folders {
                        let accent = ThemeTokens::parse_accent(&folder.accent);
                        let active = explorer.active_folder_id.as_deref() == Some(&folder.id);
                        let resp = icon_badge_button(ui, &folder.label, accent, active);

                        if resp.clicked() {
                            explorer.toggle_for_folder(&folder);
                        }

                        resp.context_menu(|ui| {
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
                ui.horizontal(|ui| {
                    if action_button(ui, "+ Folder", true).clicked() {
                        if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                            let added = registry.add_folder(picked, None, &self.pending_accent);
                            explorer.toggle_for_folder(&added);
                        }
                    }

                    egui::ComboBox::from_id_salt("bar_edge_select_vert")
                        .width(68.0)
                        .selected_text("Left")
                        .show_ui(ui, |ui| {
                            if ui.selectable_label(false, "Top").clicked() {
                                registry.set_edge(BarEdge::Top);
                            }
                            if ui.selectable_label(false, "Bottom").clicked() {
                                registry.set_edge(BarEdge::Bottom);
                            }
                            if ui.selectable_label(true, "Left").clicked() {
                                registry.set_edge(BarEdge::Left);
                            }
                        });
                });
            });
        });
    }
}
