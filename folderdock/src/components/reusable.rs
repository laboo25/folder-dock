use crate::theme::ThemeTokens;
use egui::{Color32, Pos2, Rect, Rounding, Sense, Stroke, Ui};

#[derive(Clone, Copy)]
pub enum SymbolIcon {
    Back,
    Forward,
    Up,
    Close,
    Minus,
    FolderPlus,
    External,
    Copy,
    Terminal,
    Pin,
    Eye,
}

/// Uniform height (34px) pill-free primary/secondary action button with exact vertical centering.
pub fn action_button(ui: &mut Ui, label: &str, primary: bool) -> egui::Response {
    let font_id = egui::FontId::proportional(12.5);
    let text_color = if primary {
        Color32::WHITE
    } else {
        ThemeTokens::TEXT_PRIMARY
    };
    let galley = ui
        .painter()
        .layout_no_wrap(label.to_string(), font_id, text_color);

    let desired_w = (galley.size().x + 22.0).max(52.0);
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(desired_w, 34.0), Sense::click());

    if ui.is_rect_visible(rect) {
        let hovered = resp.hovered();
        let fill = if primary {
            if hovered {
                ThemeTokens::ACCENT_COBALT_HOVER
            } else {
                ThemeTokens::ACCENT_COBALT
            }
        } else if hovered {
            ThemeTokens::SURFACE_HOVER
        } else {
            ThemeTokens::SURFACE_ELEVATED
        };
        let border = if primary {
            Color32::TRANSPARENT
        } else {
            ThemeTokens::BORDER_HAIRLINE
        };

        let p = ui.painter();
        p.rect(
            rect,
            Rounding::same(ThemeTokens::RADIUS_BUTTON),
            fill,
            Stroke::new(1.0_f32, border),
        );

        let text_pos = Pos2::new(
            rect.center().x - galley.size().x * 0.5,
            rect.center().y - galley.size().y * 0.5,
        );
        p.galley(text_pos, galley, text_color);
    }

    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Crisp mathematically-centered vector icon button (no uneven Unicode glyph baselines).
pub fn symbol_button(
    ui: &mut Ui,
    icon: SymbolIcon,
    enabled: bool,
    size_px: f32,
) -> egui::Response {
    symbol_button_inner(ui, icon, enabled, false, size_px)
}

/// Toggleable vector icon button showing active highlight state.
pub fn toggle_symbol_button(
    ui: &mut Ui,
    icon: SymbolIcon,
    active: bool,
    size_px: f32,
) -> egui::Response {
    symbol_button_inner(ui, icon, true, active, size_px)
}

fn symbol_button_inner(
    ui: &mut Ui,
    icon: SymbolIcon,
    enabled: bool,
    active: bool,
    size_px: f32,
) -> egui::Response {
    let sense = if enabled { Sense::click() } else { Sense::hover() };
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(size_px, size_px), sense);

    if ui.is_rect_visible(rect) {
        let hovered = enabled && resp.hovered();
        let fill = if active {
            ThemeTokens::SURFACE_HOVER
        } else if hovered {
            ThemeTokens::SURFACE_HOVER
        } else {
            Color32::TRANSPARENT
        };
        let stroke_color = if !enabled {
            Color32::from_rgb(65, 75, 92)
        } else if active {
            ThemeTokens::ACCENT_COBALT
        } else if hovered {
            ThemeTokens::TEXT_PRIMARY
        } else {
            ThemeTokens::TEXT_SECONDARY
        };

        let p = ui.painter();
        if active || hovered {
            let border = if active {
                ThemeTokens::ACCENT_COBALT
            } else {
                ThemeTokens::BORDER_SUBTLE
            };
            p.rect(
                rect,
                Rounding::same(8.0),
                fill,
                Stroke::new(1.0_f32, border),
            );
        }

        let c = rect.center();
        let st = Stroke::new(1.5_f32, stroke_color);
        match icon {
            SymbolIcon::Back => {
                p.line_segment([Pos2::new(c.x + 4.5, c.y), Pos2::new(c.x - 4.5, c.y)], st);
                p.line_segment([Pos2::new(c.x - 0.5, c.y - 4.0), Pos2::new(c.x - 4.5, c.y)], st);
                p.line_segment([Pos2::new(c.x - 0.5, c.y + 4.0), Pos2::new(c.x - 4.5, c.y)], st);
            }
            SymbolIcon::Forward => {
                p.line_segment([Pos2::new(c.x - 4.5, c.y), Pos2::new(c.x + 4.5, c.y)], st);
                p.line_segment([Pos2::new(c.x + 0.5, c.y - 4.0), Pos2::new(c.x + 4.5, c.y)], st);
                p.line_segment([Pos2::new(c.x + 0.5, c.y + 4.0), Pos2::new(c.x + 4.5, c.y)], st);
            }
            SymbolIcon::Up => {
                p.line_segment([Pos2::new(c.x, c.y + 4.5), Pos2::new(c.x, c.y - 4.5)], st);
                p.line_segment([Pos2::new(c.x - 4.0, c.y - 0.5), Pos2::new(c.x, c.y - 4.5)], st);
                p.line_segment([Pos2::new(c.x + 4.0, c.y - 0.5), Pos2::new(c.x, c.y - 4.5)], st);
            }
            SymbolIcon::Close => {
                p.line_segment([Pos2::new(c.x - 4.0, c.y - 4.0), Pos2::new(c.x + 4.0, c.y + 4.0)], st);
                p.line_segment([Pos2::new(c.x + 4.0, c.y - 4.0), Pos2::new(c.x - 4.0, c.y + 4.0)], st);
            }
            SymbolIcon::Minus => {
                p.line_segment([Pos2::new(c.x - 4.5, c.y), Pos2::new(c.x + 4.5, c.y)], st);
            }
            SymbolIcon::FolderPlus => {
                let body = Rect::from_center_size(Pos2::new(c.x, c.y + 1.0), egui::vec2(12.0, 9.0));
                p.rect_stroke(body, Rounding::same(2.0), st);
                p.line_segment([Pos2::new(c.x - 5.5, c.y - 4.5), Pos2::new(c.x - 1.0, c.y - 4.5)], st);
                p.line_segment([Pos2::new(c.x - 2.5, c.y + 1.0), Pos2::new(c.x + 2.5, c.y + 1.0)], st);
                p.line_segment([Pos2::new(c.x, c.y - 1.5), Pos2::new(c.x, c.y + 3.5)], st);
            }
            SymbolIcon::External => {
                let box_rect = Rect::from_center_size(Pos2::new(c.x - 1.0, c.y + 1.0), egui::vec2(9.0, 9.0));
                p.rect_stroke(box_rect, Rounding::same(2.0), st);
                p.line_segment([Pos2::new(c.x, c.y), Pos2::new(c.x + 5.0, c.y - 5.0)], st);
                p.line_segment([Pos2::new(c.x + 1.5, c.y - 5.0), Pos2::new(c.x + 5.0, c.y - 5.0)], st);
                p.line_segment([Pos2::new(c.x + 5.0, c.y - 1.5), Pos2::new(c.x + 5.0, c.y - 5.0)], st);
            }
            SymbolIcon::Copy => {
                let front = Rect::from_center_size(Pos2::new(c.x + 1.5, c.y + 1.5), egui::vec2(7.5, 8.5));
                p.rect_stroke(front, Rounding::same(1.5), st);
                p.line_segment([Pos2::new(c.x - 4.5, c.y + 2.0), Pos2::new(c.x - 4.5, c.y - 5.0)], st);
                p.line_segment([Pos2::new(c.x - 4.5, c.y - 5.0), Pos2::new(c.x + 2.0, c.y - 5.0)], st);
            }
            SymbolIcon::Terminal => {
                let frame = Rect::from_center_size(c, egui::vec2(12.5, 10.0));
                p.rect_stroke(frame, Rounding::same(2.0), st);
                p.line_segment([Pos2::new(c.x - 3.5, c.y - 2.0), Pos2::new(c.x - 1.2, c.y)], st);
                p.line_segment([Pos2::new(c.x - 3.5, c.y + 2.0), Pos2::new(c.x - 1.2, c.y)], st);
                p.line_segment([Pos2::new(c.x + 0.5, c.y + 2.0), Pos2::new(c.x + 3.5, c.y + 2.0)], st);
            }
            SymbolIcon::Pin => {
                p.line_segment([Pos2::new(c.x - 3.0, c.y - 4.5), Pos2::new(c.x + 3.0, c.y - 4.5)], st);
                p.line_segment([Pos2::new(c.x - 2.2, c.y - 4.5), Pos2::new(c.x - 3.5, c.y + 0.5)], st);
                p.line_segment([Pos2::new(c.x + 2.2, c.y - 4.5), Pos2::new(c.x + 3.5, c.y + 0.5)], st);
                p.line_segment([Pos2::new(c.x - 4.2, c.y + 0.5), Pos2::new(c.x + 4.2, c.y + 0.5)], st);
                p.line_segment([Pos2::new(c.x, c.y + 0.5), Pos2::new(c.x, c.y + 5.5)], st);
            }
            SymbolIcon::Eye => {
                let outer = Rect::from_center_size(c, egui::vec2(12.0, 7.0));
                p.rect_stroke(outer, Rounding::same(3.5), st);
                p.circle_filled(c, 1.8_f32, stroke_color);
            }
        }
    }

    if enabled && resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Sleek vector-drawn folder dock tile with centered alignment and safe clipping.
pub fn dock_folder_tile(
    ui: &mut Ui,
    label: &str,
    accent: Color32,
    active: bool,
    full_width: bool,
) -> egui::Response {
    let font_id = egui::FontId::proportional(12.5);
    let text_color = if active {
        Color32::WHITE
    } else {
        ThemeTokens::TEXT_PRIMARY
    };
    let galley = ui
        .painter()
        .layout_no_wrap(label.to_string(), font_id, text_color);

    let desired_w = if full_width {
        ui.available_width().max(120.0)
    } else {
        (galley.size().x + 44.0).clamp(84.0, 176.0)
    };
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(desired_w, 34.0), Sense::click());

    if ui.is_rect_visible(rect) {
        let hovered = resp.hovered();
        let bg = if active {
            ThemeTokens::SURFACE_HOVER
        } else if hovered {
            ThemeTokens::SURFACE_ELEVATED
        } else {
            ThemeTokens::SURFACE_TILE
        };
        let border = if active {
            accent
        } else if hovered {
            Color32::from_rgba_premultiplied(74, 84, 102, 180)
        } else {
            ThemeTokens::BORDER_SUBTLE
        };

        let p = ui.painter();
        p.rect(
            rect,
            Rounding::same(ThemeTokens::RADIUS_BUTTON),
            bg,
            Stroke::new(if active { 1.2_f32 } else { 1.0_f32 }, border),
        );

        // Two-tone crisp vector folder icon centered vertically
        let icon_x = rect.left() + 11.0;
        let icon_y = rect.center().y - 6.0;
        let tab_rect = Rect::from_min_size(Pos2::new(icon_x, icon_y), egui::vec2(6.5, 3.0));
        let body_rect =
            Rect::from_min_size(Pos2::new(icon_x, icon_y + 2.2), egui::vec2(14.0, 9.8));
        let tint_body = Color32::from_rgba_premultiplied(
            ((accent.r() as u16 * 210) / 255) as u8,
            ((accent.g() as u16 * 210) / 255) as u8,
            ((accent.b() as u16 * 210) / 255) as u8,
            220,
        );
        p.rect_filled(tab_rect, Rounding::same(1.5), accent);
        p.rect_filled(body_rect, Rounding::same(2.5), tint_body);
        p.rect_stroke(body_rect, Rounding::same(2.5), Stroke::new(1.0_f32, accent));

        // Clipped label aligned to exact vertical center
        let text_clip = Rect::from_min_max(
            Pos2::new(icon_x + 21.0, rect.top()),
            Pos2::new(rect.right() - 10.0, rect.bottom()),
        );
        let text_pos = Pos2::new(icon_x + 21.0, rect.center().y - galley.size().y * 0.5);
        p.with_clip_rect(text_clip).galley(text_pos, galley, text_color);

        if active {
            let line_rect = Rect::from_center_size(
                Pos2::new(rect.center().x, rect.bottom() - 2.0),
                egui::vec2(18.0, 2.0),
            );
            p.rect_filled(line_rect, Rounding::same(1.0), accent);
        }
    }

    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Vector-painted explorer row with exact icon, name, tabular size, and timestamp alignment.
pub fn explorer_row(
    ui: &mut Ui,
    name: &str,
    is_dir: bool,
    size_label: &str,
    modified_label: &str,
    selected: bool,
) -> egui::Response {
    let row_w = ui.available_width().max(240.0);
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(row_w, 32.0), Sense::click());

    if ui.is_rect_visible(rect) {
        let hovered = resp.hovered();
        let p = ui.painter();

        if selected {
            p.rect_filled(rect, Rounding::same(7.0), ThemeTokens::SURFACE_HOVER);
        } else if hovered {
            p.rect_filled(
                rect,
                Rounding::same(7.0),
                Color32::from_rgba_premultiplied(255, 255, 255, 10),
            );
        }

        let cy = rect.center().y;
        let icon_x = rect.left() + 10.0;

        if is_dir {
            let tab = Rect::from_min_size(Pos2::new(icon_x, cy - 5.5), egui::vec2(6.0, 2.5));
            let body = Rect::from_min_size(Pos2::new(icon_x, cy - 3.5), egui::vec2(13.0, 9.0));
            p.rect_filled(tab, Rounding::same(1.2), ThemeTokens::ACCENT_COBALT);
            p.rect_filled(body, Rounding::same(2.0), ThemeTokens::ACCENT_COBALT);
        } else {
            let doc = Rect::from_min_size(Pos2::new(icon_x + 1.5, cy - 6.0), egui::vec2(10.0, 12.0));
            p.rect_stroke(
                doc,
                Rounding::same(2.0),
                Stroke::new(1.2_f32, ThemeTokens::TEXT_MUTED),
            );
            p.line_segment(
                [Pos2::new(icon_x + 4.0, cy - 2.0), Pos2::new(icon_x + 9.0, cy - 2.0)],
                Stroke::new(1.0_f32, ThemeTokens::TEXT_MUTED),
            );
            p.line_segment(
                [Pos2::new(icon_x + 4.0, cy + 1.5), Pos2::new(icon_x + 8.0, cy + 1.5)],
                Stroke::new(1.0_f32, ThemeTokens::TEXT_MUTED),
            );
        }

        // Right-aligned tabular metadata
        let date_font = egui::FontId::monospace(11.0);
        let date_galley =
            p.layout_no_wrap(modified_label.to_string(), date_font.clone(), ThemeTokens::TEXT_MUTED);
        let date_x = rect.right() - 10.0 - date_galley.size().x;
        p.galley(
            Pos2::new(date_x, cy - date_galley.size().y * 0.5),
            date_galley,
            ThemeTokens::TEXT_MUTED,
        );

        let size_x_limit = if !size_label.is_empty() {
            let size_galley =
                p.layout_no_wrap(size_label.to_string(), date_font, ThemeTokens::TEXT_MUTED);
            let size_x = date_x - 16.0 - size_galley.size().x;
            p.galley(
                Pos2::new(size_x, cy - size_galley.size().y * 0.5),
                size_galley,
                ThemeTokens::TEXT_MUTED,
            );
            size_x - 12.0
        } else {
            date_x - 12.0
        };

        // Clipped item name aligned on exact centerline
        let name_color = if is_dir {
            ThemeTokens::TEXT_PRIMARY
        } else {
            ThemeTokens::TEXT_SECONDARY
        };
        let name_galley = p.layout_no_wrap(
            name.to_string(),
            egui::FontId::proportional(13.0),
            name_color,
        );
        let name_clip = Rect::from_min_max(
            Pos2::new(icon_x + 22.0, rect.top()),
            Pos2::new(size_x_limit.max(icon_x + 40.0), rect.bottom()),
        );
        p.with_clip_rect(name_clip).galley(
            Pos2::new(icon_x + 22.0, cy - name_galley.size().y * 0.5),
            name_galley,
            name_color,
        );
    }

    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Minimal 6-dot drag grip drawn cleanly with painter circles.
pub fn drag_grip_handle(ui: &mut Ui) -> egui::Response {
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(18.0, 34.0), Sense::drag());
    if ui.is_rect_visible(rect) {
        let color = if resp.hovered() {
            ThemeTokens::TEXT_PRIMARY
        } else {
            ThemeTokens::TEXT_MUTED
        };
        let cx = rect.center().x;
        let cy = rect.center().y;
        for col_dx in [-2.5_f32, 2.5_f32] {
            for row_dy in [-5.0_f32, 0.0_f32, 5.0_f32] {
                ui.painter()
                    .circle_filled(Pos2::new(cx + col_dx, cy + row_dy), 1.3_f32, color);
            }
        }
    }
    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::Grab);
    }
    resp
}

/// Reusable single-line search input with centered alignment and safe width reservation.
pub fn search_input(ui: &mut Ui, query: &mut String, hint: &str) {
    let target_w = (ui.available_width() - 204.0).clamp(130.0, 240.0);
    ui.allocate_ui_with_layout(
        egui::vec2(target_w + 30.0, 30.0),
        egui::Layout::left_to_right(egui::Align::Center),
        |ui| {
            let edit = egui::TextEdit::singleline(query)
                .hint_text(hint)
                .desired_width(target_w);
            ui.add(edit);
            if !query.is_empty() && symbol_button(ui, SymbolIcon::Close, true, 26.0).clicked() {
                query.clear();
            }
        },
    );
}
