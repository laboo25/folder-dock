use crate::components::{
    action_button, draw_symbol, explorer_row, search_input, symbol_button, toggle_symbol_button,
    SymbolIcon,
};
use crate::explorer::fs_scanner::{
    format_bytes, open_terminal_at, scan_directory, FsEntry, SortField,
};
use crate::registry::{BarEdge, FolderRegistry, WorkingFolder};
use crate::theme::ThemeTokens;
use egui::{Color32, Pos2, RichText, ScrollArea};
use std::fs;
use std::path::PathBuf;
use std::time::{Duration, Instant};

pub struct RelativeExplorer {
    pub active_folder_id: Option<String>,
    pub current_path: Option<PathBuf>,
    history_back: Vec<PathBuf>,
    history_forward: Vec<PathBuf>,
    search_query: String,
    sort_field: SortField,
    show_hidden: bool,
    entries: Vec<FsEntry>,
    error_message: Option<String>,
    selected_entry: Option<PathBuf>,
    preview_text: Option<String>,
    new_folder_name: String,
    creating_folder: bool,
    status_flash: Option<(String, Instant)>,
}

impl Default for RelativeExplorer {
    fn default() -> Self {
        Self {
            active_folder_id: None,
            current_path: None,
            history_back: Vec::new(),
            history_forward: Vec::new(),
            search_query: String::new(),
            sort_field: SortField::Name,
            show_hidden: false,
            entries: Vec::new(),
            error_message: None,
            selected_entry: None,
            preview_text: None,
            new_folder_name: String::new(),
            creating_folder: false,
            status_flash: None,
        }
    }
}

impl RelativeExplorer {
    pub fn is_open(&self) -> bool {
        self.current_path.is_some()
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
        self.status_flash = None;
        self.navigate_to(folder.path.clone(), false);
    }

    pub fn close(&mut self) {
        self.active_folder_id = None;
        self.current_path = None;
        self.selected_entry = None;
        self.preview_text = None;
        self.status_flash = None;
    }

    fn set_flash(&mut self, msg: &str) {
        self.status_flash = Some((msg.to_string(), Instant::now()));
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
            match scan_directory(path, &self.search_query, &self.sort_field, self.show_hidden) {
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

    fn format_breadcrumb(path: &std::path::Path) -> String {
        let parts: Vec<String> = path
            .components()
            .map(|c| c.as_os_str().to_string_lossy().to_string())
            .filter(|s| s != "\\" && s != "/")
            .map(|s| {
                if s.chars().count() > 14 {
                    let prefix: String = s.chars().take(13).collect();
                    format!("{prefix}…")
                } else {
                    s
                }
            })
            .collect();
        if parts.len() <= 2 {
            parts.join("  /  ")
        } else {
            let tail = &parts[parts.len() - 2..];
            format!("…  /  {}", tail.join("  /  "))
        }
    }

    pub fn render(
        &mut self,
        ui: &mut egui::Ui,
        ctx: &egui::Context,
        registry: &mut FolderRegistry,
        edge: &BarEdge,
        dock_width: f32,
    ) {
        let Some(current_path) = self.current_path.clone() else {
            return;
        };

        if ctx.input(|i| i.key_pressed(egui::Key::Escape)) {
            if self.creating_folder {
                self.creating_folder = false;
            } else {
                self.close();
                return;
            }
        }
        if ctx.input(|i| i.key_pressed(egui::Key::F5)) {
            self.refresh();
            self.set_flash("Refreshed");
        }

        if let Some((_, at)) = &self.status_flash {
            if at.elapsed() > Duration::from_secs(2) {
                self.status_flash = None;
            }
        }

        let already_pinned = registry
            .folders()
            .iter()
            .any(|f| f.path == current_path);

        let (panel_w, panel_h) = match edge {
            BarEdge::Left => (ThemeTokens::EXPLORER_LEFT_WIDTH, ThemeTokens::DOCK_LEFT_HEIGHT),
            _ => (dock_width, ThemeTokens::EXPLORER_HEIGHT),
        };

        ui.allocate_ui_with_layout(
            egui::vec2(panel_w, panel_h),
            egui::Layout::top_down(egui::Align::Min),
            |ui| {
                ThemeTokens::explorer_frame().show(ui, |ui| {
                    ui.set_min_size(egui::vec2(panel_w - 28.0, panel_h - 28.0));

                    // Row 1: navigation + breadcrumb + modern utility icons
                    ui.horizontal_centered(|ui| {
                        ui.set_height(32.0);
                        if symbol_button(ui, SymbolIcon::Back, !self.history_back.is_empty(), 29.0)
                            .on_hover_text("Back")
                            .clicked()
                        {
                            self.go_back();
                        }
                        if symbol_button(
                            ui,
                            SymbolIcon::Forward,
                            !self.history_forward.is_empty(),
                            29.0,
                        )
                        .on_hover_text("Forward")
                        .clicked()
                        {
                            self.go_forward();
                        }
                        if symbol_button(
                            ui,
                            SymbolIcon::Up,
                            current_path.parent().is_some(),
                            29.0,
                        )
                        .on_hover_text("Parent folder")
                        .clicked()
                        {
                            self.go_up();
                        }

                        ui.add_space(4.0);
                        ui.label(
                            RichText::new(Self::format_breadcrumb(&current_path))
                                .color(ThemeTokens::TEXT_PRIMARY)
                                .strong()
                                .size(13.0),
                        )
                        .on_hover_text(current_path.to_string_lossy().to_string());

                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            if symbol_button(ui, SymbolIcon::Close, true, 29.0)
                                .on_hover_text("Close explorer (Esc)")
                                .clicked()
                            {
                                self.close();
                            }
                            if symbol_button(ui, SymbolIcon::External, true, 29.0)
                                .on_hover_text("Open in OS Explorer")
                                .clicked()
                            {
                                let _ = open::that(&current_path);
                            }
                            if symbol_button(ui, SymbolIcon::Refresh, true, 29.0)
                                .on_hover_text("Refresh (F5)")
                                .clicked()
                            {
                                self.refresh();
                                self.set_flash("Refreshed");
                            }
                            if symbol_button(ui, SymbolIcon::Terminal, true, 29.0)
                                .on_hover_text("Open Terminal Here")
                                .clicked()
                            {
                                open_terminal_at(&current_path);
                                self.set_flash("Terminal opened");
                            }
                            if symbol_button(ui, SymbolIcon::Copy, true, 29.0)
                                .on_hover_text("Copy current folder path")
                                .clicked()
                            {
                                let p = current_path.to_string_lossy().to_string();
                                ctx.output_mut(|o| o.copied_text = p);
                                self.set_flash("Path copied");
                            }
                            if toggle_symbol_button(ui, SymbolIcon::Pin, already_pinned, 29.0)
                                .on_hover_text(if already_pinned {
                                    "Already pinned on dock"
                                } else {
                                    "Pin this folder to dock"
                                })
                                .clicked()
                                && !already_pinned
                            {
                                registry.add_folder(current_path.clone(), None, "cobalt");
                                self.set_flash("Pinned to dock");
                            }
                            if toggle_symbol_button(
                                ui,
                                SymbolIcon::FolderPlus,
                                self.creating_folder,
                                29.0,
                            )
                            .on_hover_text("New folder")
                            .clicked()
                            {
                                self.creating_folder = !self.creating_folder;
                            }
                        });
                    });

                    ui.add_space(4.0);
                    ui.separator();
                    ui.add_space(4.0);

                    if self.creating_folder {
                        ui.horizontal_centered(|ui| {
                            ui.set_height(34.0);
                            ui.add(
                                egui::TextEdit::singleline(&mut self.new_folder_name)
                                    .hint_text("New folder name")
                                    .desired_width(250.0),
                            );
                            if action_button(ui, "Create", true).clicked()
                                && !self.new_folder_name.trim().is_empty()
                            {
                                let target = current_path.join(self.new_folder_name.trim());
                                if fs::create_dir_all(&target).is_ok() {
                                    self.new_folder_name.clear();
                                    self.creating_folder = false;
                                    self.refresh();
                                    self.set_flash("Folder created");
                                }
                            }
                            if action_button(ui, "Cancel", false).clicked() {
                                self.creating_folder = false;
                                self.new_folder_name.clear();
                            }
                        });
                        ui.add_space(4.0);
                        ui.separator();
                        ui.add_space(4.0);
                    }

                    // Row 2: search input + hidden Eye/EyeOff toggle + status/count + sort
                    ui.horizontal_centered(|ui| {
                        ui.set_height(30.0);
                        let prev_query = self.search_query.clone();
                        search_input(ui, &mut self.search_query, "Filter current folder...");
                        if self.search_query != prev_query {
                            self.refresh();
                        }

                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            let prev_sort = self.sort_field.clone();
                            egui::ComboBox::from_id_salt("sort_explorer")
                                .width(86.0)
                                .selected_text(match self.sort_field {
                                    SortField::Name => "Name",
                                    SortField::Size => "Size",
                                    SortField::Modified => "Modified",
                                })
                                .show_ui(ui, |ui| {
                                    ui.selectable_value(&mut self.sort_field, SortField::Name, "Name");
                                    ui.selectable_value(&mut self.sort_field, SortField::Size, "Size");
                                    ui.selectable_value(
                                        &mut self.sort_field,
                                        SortField::Modified,
                                        "Modified",
                                    );
                                });
                            if self.sort_field != prev_sort {
                                self.refresh();
                            }

                            let eye_icon = if self.show_hidden {
                                SymbolIcon::Eye
                            } else {
                                SymbolIcon::EyeOff
                            };
                            if toggle_symbol_button(ui, eye_icon, self.show_hidden, 28.0)
                                .on_hover_text(if self.show_hidden {
                                    "Hide dotfiles"
                                } else {
                                    "Show hidden dotfiles"
                                })
                                .clicked()
                            {
                                self.show_hidden = !self.show_hidden;
                                self.refresh();
                            }

                            if let Some((msg, _)) = &self.status_flash {
                                ui.label(
                                    RichText::new(msg)
                                        .color(ThemeTokens::ACCENT_COBALT_LIGHT)
                                        .size(11.5),
                                );
                                let (icon_r, _) =
                                    ui.allocate_exact_size(egui::vec2(14.0, 14.0), egui::Sense::hover());
                                draw_symbol(
                                    ui.painter(),
                                    SymbolIcon::Check,
                                    Pos2::new(icon_r.center().x, icon_r.center().y),
                                    ThemeTokens::ACCENT_EMERALD,
                                    1.6_f32,
                                );
                            } else {
                                ui.label(
                                    RichText::new(format!("{} items", self.entries.len()))
                                        .color(ThemeTokens::TEXT_MUTED)
                                        .size(11.5),
                                );
                            }
                        });
                    });

                    ui.add_space(4.0);
                    ui.separator();

                    if let Some(err) = &self.error_message {
                        ui.add_space(10.0);
                        ui.label(RichText::new(err).color(ThemeTokens::ACCENT_CRIMSON));
                        return;
                    }

                    // Header row precisely aligned with `explorer_row` column coordinates
                    if !self.entries.is_empty() {
                        let header_w = ui.available_width().max(260.0);
                        let (hrect, _) =
                            ui.allocate_exact_size(egui::vec2(header_w, 24.0), egui::Sense::hover());
                        if ui.is_rect_visible(hrect) {
                            let p = ui.painter();
                            let cy = hrect.center().y;
                            let hfont = egui::FontId::proportional(11.0);
                            let name_g =
                                p.layout_no_wrap("Name".to_string(), hfont.clone(), ThemeTokens::TEXT_MUTED);
                            p.galley(
                                Pos2::new(hrect.left() + 33.0, cy - name_g.size().y * 0.5),
                                name_g,
                                ThemeTokens::TEXT_MUTED,
                            );

                            let date_right = hrect.right() - 10.0;
                            let mod_g = p.layout_no_wrap(
                                "Modified".to_string(),
                                hfont.clone(),
                                ThemeTokens::TEXT_MUTED,
                            );
                            p.galley(
                                Pos2::new(date_right - mod_g.size().x, cy - mod_g.size().y * 0.5),
                                mod_g,
                                ThemeTokens::TEXT_MUTED,
                            );

                            let size_right = date_right - 106.0;
                            let size_g =
                                p.layout_no_wrap("Size".to_string(), hfont, ThemeTokens::TEXT_MUTED);
                            p.galley(
                                Pos2::new(size_right - size_g.size().x, cy - size_g.size().y * 0.5),
                                size_g,
                                ThemeTokens::TEXT_MUTED,
                            );
                        }
                    }

                    let entries_snapshot = self.entries.clone();
                    let mut pending_nav: Option<PathBuf> = None;
                    let mut pending_preview: Option<FsEntry> = None;
                    let list_height = if self.preview_text.is_some() {
                        panel_h - 252.0
                    } else {
                        panel_h - 158.0
                    };

                    ScrollArea::vertical()
                        .max_height(list_height.max(110.0))
                        .show(ui, |ui| {
                            if entries_snapshot.is_empty() {
                                ui.add_space(36.0);
                                ui.vertical_centered(|ui| {
                                    ui.label(
                                        RichText::new("No items found in this folder.")
                                            .color(ThemeTokens::TEXT_MUTED)
                                            .size(12.5),
                                    );
                                });
                            }
                            for entry in &entries_snapshot {
                                let is_selected = self.selected_entry.as_ref() == Some(&entry.path);
                                let size_text = if entry.is_dir {
                                    String::new()
                                } else {
                                    format_bytes(entry.size_bytes)
                                };
                                let resp = explorer_row(
                                    ui,
                                    &entry.name,
                                    entry.is_dir,
                                    &size_text,
                                    &entry.modified_label,
                                    is_selected,
                                );

                                if resp.double_clicked() {
                                    if entry.is_dir {
                                        pending_nav = Some(entry.path.clone());
                                    } else {
                                        let _ = open::that(&entry.path);
                                    }
                                } else if resp.clicked() {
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

                    if let Some(preview) = self.preview_text.clone() {
                        let preview_name = self
                            .selected_entry
                            .as_ref()
                            .and_then(|p| p.file_name())
                            .map(|s| s.to_string_lossy().to_string())
                            .unwrap_or_else(|| "Preview".to_string());
                        let mut close_preview = false;

                        ui.add_space(6.0);
                        egui::Frame::none()
                            .fill(ThemeTokens::SURFACE_INPUT)
                            .stroke(egui::Stroke::new(1.0_f32, ThemeTokens::BORDER_SUBTLE))
                            .rounding(egui::Rounding::same(8.0))
                            .inner_margin(egui::Margin::symmetric(10.0, 6.0))
                            .show(ui, |ui| {
                                ui.horizontal_centered(|ui| {
                                    ui.set_height(22.0);
                                    ui.label(
                                        RichText::new(preview_name)
                                            .color(ThemeTokens::TEXT_PRIMARY)
                                            .strong()
                                            .size(11.5),
                                    );
                                    ui.with_layout(
                                        egui::Layout::right_to_left(egui::Align::Center),
                                        |ui| {
                                            if symbol_button(ui, SymbolIcon::Close, true, 22.0)
                                                .on_hover_text("Close preview")
                                                .clicked()
                                            {
                                                close_preview = true;
                                            }
                                        },
                                    );
                                });
                                ui.separator();
                                ScrollArea::vertical().max_height(66.0).show(ui, |ui| {
                                    ui.label(
                                        RichText::new(preview)
                                            .monospace()
                                            .color(Color32::from_rgb(203, 213, 225))
                                            .size(11.0),
                                    );
                                });
                            });

                        if close_preview {
                            self.preview_text = None;
                            self.selected_entry = None;
                        }
                    }
                });
            },
        );
    }
}
