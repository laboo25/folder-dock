use crate::components::{action_button, search_input};
use crate::explorer::fs_scanner::{format_bytes, scan_directory, FsEntry, SortField};
use crate::registry::{BarEdge, WorkingFolder};
use crate::theme::ThemeTokens;
use egui::{Align2, Color32, Pos2, Rect, RichText, ScrollArea};
use std::fs;
use std::path::PathBuf;

pub struct RelativeExplorer {
    pub active_folder_id: Option<String>,
    pub current_path: Option<PathBuf>,
    bar_rect: Option<Rect>,
    bar_edge: BarEdge,
    history_back: Vec<PathBuf>,
    history_forward: Vec<PathBuf>,
    search_query: String,
    sort_field: SortField,
    entries: Vec<FsEntry>,
    error_message: Option<String>,
    selected_entry: Option<PathBuf>,
    preview_text: Option<String>,
    new_folder_name: String,
    creating_folder: bool,
}

impl Default for RelativeExplorer {
    fn default() -> Self {
        Self {
            active_folder_id: None,
            current_path: None,
            bar_rect: None,
            bar_edge: BarEdge::Top,
            history_back: Vec::new(),
            history_forward: Vec::new(),
            search_query: String::new(),
            sort_field: SortField::Name,
            entries: Vec::new(),
            error_message: None,
            selected_entry: None,
            preview_text: None,
            new_folder_name: String::new(),
            creating_folder: false,
        }
    }
}

impl RelativeExplorer {
    pub fn update_bar_geometry(&mut self, rect: Rect, edge: BarEdge) {
        self.bar_rect = Some(rect);
        self.bar_edge = edge;
    }

    pub fn toggle_for_folder(&mut self, folder: &WorkingFolder) {
        if self.active_folder_id.as_deref() == Some(&folder.id) {
            self.close();
            return;
        }
        self.active_folder_id = Some(folder.id.clone());
        self.history_back.clear();
        self.history_forward.clear();
        self.search_query.clear();
        self.selected_entry = None;
        self.preview_text = None;
        self.creating_folder = false;
        self.navigate_to(folder.path.clone(), false);
    }

    pub fn close(&mut self) {
        self.active_folder_id = None;
        self.current_path = None;
        self.selected_entry = None;
        self.preview_text = None;
    }

    pub fn navigate_to(&mut self, path: PathBuf, record_history: bool) {
        if record_history {
            if let Some(prev) = self.current_path.clone() {
                self.history_back.push(prev);
                self.history_forward.clear();
            }
        }
        self.current_path = Some(path);
        self.selected_entry = None;
        self.preview_text = None;
        self.refresh();
    }

    pub fn refresh(&mut self) {
        if let Some(path) = &self.current_path {
            match scan_directory(path, &self.search_query, &self.sort_field) {
                Ok(list) => {
                    self.entries = list;
                    self.error_message = None;
                }
                Err(err) => {
                    self.entries.clear();
                    self.error_message = Some(err);
                }
            }
        }
    }

    fn go_back(&mut self) {
        if let Some(prev) = self.history_back.pop() {
            if let Some(curr) = self.current_path.clone() {
                self.history_forward.push(curr);
            }
            self.current_path = Some(prev);
            self.refresh();
        }
    }

    fn go_forward(&mut self) {
        if let Some(next) = self.history_forward.pop() {
            if let Some(curr) = self.current_path.clone() {
                self.history_back.push(curr);
            }
            self.current_path = Some(next);
            self.refresh();
        }
    }

    fn go_up(&mut self) {
        if let Some(parent) = self.current_path.as_ref().and_then(|p| p.parent()) {
            self.navigate_to(parent.to_path_buf(), true);
        }
    }

    fn load_preview(&mut self, entry: &FsEntry) {
        self.selected_entry = Some(entry.path.clone());
        if entry.is_dir {
            self.preview_text = None;
            return;
        }
        if entry.size_bytes <= 128 * 1024 {
            if let Ok(content) = fs::read_to_string(&entry.path) {
                let snippet: String = content.lines().take(24).collect::<Vec<_>>().join("\n");
                self.preview_text = Some(snippet);
                return;
            }
        }
        self.preview_text = None;
    }

    pub fn render(&mut self, ctx: &egui::Context) {
        let Some(current_path) = self.current_path.clone() else {
            return;
        };

        let screen = ctx.screen_rect();
        let bar = self.bar_rect.unwrap_or(screen);
        let margin = 8.0;

        // Match the explorer window dimensions directly to the bar's width (Top/Bottom) or height (Left)
        let (popup_pos, popup_size) = match self.bar_edge {
            BarEdge::Top => {
                let w = (bar.width() - margin * 2.0).max(320.0);
                let h = (screen.bottom() - bar.bottom() - margin * 2.0).clamp(240.0, 480.0);
                (Pos2::new(bar.left() + margin, bar.bottom() + margin), [w, h])
            }
            BarEdge::Bottom => {
                let w = (bar.width() - margin * 2.0).max(320.0);
                let h = (bar.top() - screen.top() - margin * 2.0).clamp(240.0, 480.0);
                (Pos2::new(bar.left() + margin, bar.top() - h - margin), [w, h])
            }
            BarEdge::Left => {
                let w = (screen.right() - bar.right() - margin * 2.0).clamp(360.0, 680.0);
                let h = (bar.height() - margin * 2.0).max(300.0);
                (Pos2::new(bar.right() + margin, bar.top() + margin), [w, h])
            }
        };

        let mut open = true;
        egui::Window::new("folder_explorer_popup")
            .title_bar(false)
            .resizable(false)
            .collapsible(false)
            .open(&mut open)
            .fixed_pos(popup_pos)
            .fixed_size(popup_size)
            .pivot(Align2::LEFT_TOP)
            .show(ctx, |ui| {
                // Minimal single-row header
                ui.horizontal(|ui| {
                    if ui
                        .add_enabled(!self.history_back.is_empty(), egui::Button::new("←"))
                        .clicked()
                    {
                        self.go_back();
                    }
                    if ui
                        .add_enabled(!self.history_forward.is_empty(), egui::Button::new("→"))
                        .clicked()
                    {
                        self.go_forward();
                    }
                    if ui
                        .add_enabled(current_path.parent().is_some(), egui::Button::new("↑"))
                        .clicked()
                    {
                        self.go_up();
                    }

                    ui.label(
                        RichText::new(current_path.to_string_lossy().to_string())
                            .color(ThemeTokens::TEXT_PRIMARY)
                            .strong()
                            .size(13.0),
                    );

                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        if ui.button("×").clicked() {
                            self.close();
                        }
                        if action_button(ui, "+ Folder", false).clicked() {
                            self.creating_folder = !self.creating_folder;
                        }
                    });
                });

                ui.separator();

                if self.creating_folder {
                    ui.horizontal(|ui| {
                        ui.add(
                            egui::TextEdit::singleline(&mut self.new_folder_name)
                                .hint_text("Folder name")
                                .desired_width(220.0),
                        );
                        if action_button(ui, "Create", true).clicked() && !self.new_folder_name.trim().is_empty() {
                            let target = current_path.join(self.new_folder_name.trim());
                            if fs::create_dir_all(&target).is_ok() {
                                self.new_folder_name.clear();
                                self.creating_folder = false;
                                self.refresh();
                            }
                        }
                        if action_button(ui, "Cancel", false).clicked() {
                            self.creating_folder = false;
                            self.new_folder_name.clear();
                        }
                    });
                    ui.separator();
                }

                ui.horizontal(|ui| {
                    let prev_query = self.search_query.clone();
                    search_input(ui, &mut self.search_query, "Filter...");
                    if self.search_query != prev_query {
                        self.refresh();
                    }

                    let prev_sort = self.sort_field.clone();
                    egui::ComboBox::from_id_salt("sort_explorer")
                        .selected_text(match self.sort_field {
                            SortField::Name => "Name",
                            SortField::Size => "Size",
                            SortField::Modified => "Modified",
                        })
                        .show_ui(ui, |ui| {
                            ui.selectable_value(&mut self.sort_field, SortField::Name, "Name");
                            ui.selectable_value(&mut self.sort_field, SortField::Size, "Size");
                            ui.selectable_value(&mut self.sort_field, SortField::Modified, "Modified");
                        });
                    if self.sort_field != prev_sort {
                        self.refresh();
                    }
                });

                ui.separator();

                if let Some(err) = &self.error_message {
                    ui.label(RichText::new(err).color(ThemeTokens::ACCENT_CRIMSON));
                    return;
                }

                let entries_snapshot = self.entries.clone();
                let mut pending_nav: Option<PathBuf> = None;
                let mut pending_preview: Option<FsEntry> = None;

                ScrollArea::vertical().max_height(popup_size[1] - 150.0).show(ui, |ui| {
                    if entries_snapshot.is_empty() {
                        ui.label(
                            RichText::new("Empty folder.")
                                .color(ThemeTokens::TEXT_MUTED)
                                .size(12.5),
                        );
                    }
                    for entry in &entries_snapshot {
                        let is_selected = self.selected_entry.as_ref() == Some(&entry.path);
                        let prefix = if entry.is_dir { "▸" } else { "·" };
                        let row_resp = ui.horizontal(|ui| {
                            let label_resp = ui.selectable_label(
                                is_selected,
                                RichText::new(format!("{}  {}", prefix, entry.name))
                                    .color(if entry.is_dir {
                                        ThemeTokens::TEXT_PRIMARY
                                    } else {
                                        ThemeTokens::TEXT_SECONDARY
                                    })
                                    .size(13.0),
                            );
                            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                ui.label(
                                    RichText::new(&entry.modified_label)
                                        .color(ThemeTokens::TEXT_MUTED)
                                        .monospace()
                                        .size(11.0),
                                );
                                if !entry.is_dir {
                                    ui.label(
                                        RichText::new(format_bytes(entry.size_bytes))
                                            .color(ThemeTokens::TEXT_MUTED)
                                            .monospace()
                                            .size(11.0),
                                    );
                                }
                            });
                            label_resp
                        });

                        let clicked_resp = row_resp.inner;
                        if clicked_resp.double_clicked() {
                            if entry.is_dir {
                                pending_nav = Some(entry.path.clone());
                            } else {
                                let _ = open::that(&entry.path);
                            }
                        } else if clicked_resp.clicked() {
                            if entry.is_dir {
                                pending_nav = Some(entry.path.clone());
                            } else {
                                pending_preview = Some(entry.clone());
                            }
                        }
                    }
                });

                if let Some(target) = pending_nav {
                    self.navigate_to(target, true);
                } else if let Some(entry) = pending_preview {
                    self.load_preview(&entry);
                }

                if let Some(preview) = &self.preview_text {
                    ui.separator();
                    ScrollArea::vertical().max_height(80.0).show(ui, |ui| {
                        ui.label(
                            RichText::new(preview)
                                .monospace()
                                .color(Color32::from_rgb(203, 213, 225))
                                .size(11.5),
                        );
                    });
                }
            });

        if !open {
            self.close();
        }
    }
}
