use crate::components::{action_button, icon_badge_button};
use crate::explorer::RelativeExplorer;
use crate::registry::{BarEdge, FolderRegistry};
use crate::theme::ThemeTokens;
use crate::version;
use egui::RichText;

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
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        let edge = registry.edge().clone();

        let bar_rect = match edge {
            BarEdge::Top => {
                let resp = egui::TopBottomPanel::top("folderdock_bar")
                    .exact_height(ThemeTokens::BAR_HEIGHT)
                    .show(ctx, |ui| self.render_horizontal_contents(ui, registry, explorer));
                resp.response.rect
            }
            BarEdge::Bottom => {
                let resp = egui::TopBottomPanel::bottom("folderdock_bar")
                    .exact_height(ThemeTokens::BAR_HEIGHT)
                    .show(ctx, |ui| self.render_horizontal_contents(ui, registry, explorer));
                resp.response.rect
            }
            BarEdge::Left => {
                let resp = egui::SidePanel::left("folderdock_bar")
                    .exact_width(210.0)
                    .resizable(false)
                    .show(ctx, |ui| self.render_vertical_contents(ui, registry, explorer));
                resp.response.rect
            }
        };

        explorer.update_bar_geometry(bar_rect, edge);
    }

    fn render_horizontal_contents(
        &mut self,
        ui: &mut egui::Ui,
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        ui.horizontal_centered(|ui| {
            ui.label(
                RichText::new(format!("{} {}", version::APP_NAME, version::display_version()))
                    .color(ThemeTokens::TEXT_PRIMARY)
                    .strong()
                    .size(13.0),
            );
            ui.separator();

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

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

            if let Some(id) = remove_id {
                if explorer.active_folder_id.as_deref() == Some(&id) {
                    explorer.close();
                }
                registry.remove_folder(&id);
            }

            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                if action_button(ui, "+ Folder", true).clicked() {
                    if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                        let added = registry.add_folder(picked, None, &self.pending_accent);
                        explorer.toggle_for_folder(&added);
                    }
                }

                egui::ComboBox::from_id_salt("bar_edge_select")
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
        registry: &mut FolderRegistry,
        explorer: &mut RelativeExplorer,
    ) {
        ui.vertical(|ui| {
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                ui.label(
                    RichText::new(format!("{} {}", version::APP_NAME, version::display_version()))
                        .color(ThemeTokens::TEXT_PRIMARY)
                        .strong()
                        .size(13.0),
                );
            });
            ui.separator();

            let folders = registry.folders().to_vec();
            let mut remove_id: Option<String> = None;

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

            if let Some(id) = remove_id {
                if explorer.active_folder_id.as_deref() == Some(&id) {
                    explorer.close();
                }
                registry.remove_folder(&id);
            }

            ui.with_layout(egui::Layout::bottom_up(egui::Align::LEFT), |ui| {
                ui.add_space(6.0);
                if action_button(ui, "+ Folder", true).clicked() {
                    if let Some(picked) = rfd::FileDialog::new().pick_folder() {
                        let added = registry.add_folder(picked, None, &self.pending_accent);
                        explorer.toggle_for_folder(&added);
                    }
                }
                egui::ComboBox::from_id_salt("bar_edge_select_vert")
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
    }
}
