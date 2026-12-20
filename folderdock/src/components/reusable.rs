use crate::theme::ThemeTokens;
use egui::{epaint::PathShape, Color32, Painter, Pos2, Rect, Rounding, Sense, Stroke, Ui};

#[derive(Clone, Copy)]
pub enum SymbolIcon {
    Back,
    Forward,
    Up,
    Close,
    Minus,
    Plus,
    FolderPlus,
    External,
    Copy,
    Check,
    Terminal,
    Pin,
    Eye,
    EyeOff,
    Refresh,
    Search,
    DockTop,
    DockBottom,
    DockLeft,
}

/// Draws a modern Lucide-inspired vector glyph centered precisely inside `center`.
pub fn draw_symbol(p: &Painter, icon: SymbolIcon, center: Pos2, color: Color32, stroke_w: f32) {
    let st = Stroke::new(stroke_w, color);
    let c = center;
    let line = |a: (f32, f32), b: (f32, f32)| {
        p.line_segment([Pos2::new(c.x + a.0, c.y + a.1), Pos2::new(c.x + b.0, c.y + b.1)], st);
    };
    let poly = |pts: &[(f32, f32)]| {
        let vec = pts
            .iter()
            .map(|(dx, dy)| Pos2::new(c.x + dx, c.y + dy))
            .collect();
        p.add(PathShape::line(vec, st));
    };

    match icon {
        SymbolIcon::Back => {
            line((4.8, 0.0), (-4.6, 0.0));
            poly(&[(-0.4, -4.4), (-4.8, 0.0), (-0.4, 4.4)]);
        }
        SymbolIcon::Forward => {
            line((-4.8, 0.0), (4.6, 0.0));
            poly(&[(0.4, -4.4), (4.8, 0.0), (0.4, 4.4)]);
        }
        SymbolIcon::Up => {
            line((0.0, 4.8), (0.0, -4.6));
            poly(&[(-4.4, -0.4), (0.0, -4.8), (4.4, -0.4)]);
        }
        SymbolIcon::Close => {
            line((-4.0, -4.0), (4.0, 4.0));
            line((4.0, -4.0), (-4.0, 4.0));
        }
        SymbolIcon::Minus => {
            line((-4.8, 0.0), (4.8, 0.0));
        }
        SymbolIcon::Plus => {
            line((-4.6, 0.0), (4.6, 0.0));
            line((0.0, -4.6), (0.0, 4.6));
        }
        SymbolIcon::Check => {
            poly(&[(-4.8, 0.4), (-1.4, 3.8), (5.0, -3.6)]);
        }
        SymbolIcon::FolderPlus => {
            poly(&[
                (-6.0, -3.8),
                (-6.0, 4.6),
                (6.0, 4.6),
                (6.0, -2.4),
                (0.4, -2.4),
                (-1.2, -4.4),
                (-5.2, -4.4),
                (-6.0, -3.8),
            ]);
            line((-2.3, 1.2), (2.3, 1.2));
            line((0.0, -1.1), (0.0, 3.5));
        }
        SymbolIcon::External => {
            poly(&[
                (-0.8, -4.8),
                (-4.6, -4.8),
                (-5.4, -4.0),
                (-5.4, 4.6),
                (-4.6, 5.4),
                (4.0, 5.4),
                (4.8, 4.6),
                (4.8, 0.8),
            ]);
            line((-0.8, 0.8), (5.4, -5.4));
            poly(&[(1.4, -5.4), (5.4, -5.4), (5.4, -1.4)]);
        }
        SymbolIcon::Copy => {
            let front = Rect::from_min_max(Pos2::new(c.x - 1.5, c.y - 1.5), Pos2::new(c.x + 5.3, c.y + 5.5));
            p.rect_stroke(front, Rounding::same(1.8), st);
            poly(&[
                (-2.0, 2.2),
                (-4.2, 2.2),
                (-5.0, 1.4),
                (-5.0, -4.4),
                (-4.2, -5.2),
                (1.4, -5.2),
                (2.2, -4.4),
                (2.2, -2.0),
            ]);
        }
        SymbolIcon::Terminal => {
            let frame = Rect::from_center_size(c, egui::vec2(12.6, 10.2));
            p.rect_stroke(frame, Rounding::same(2.2), st);
            poly(&[(-3.6, -2.1), (-1.2, 0.1), (-3.6, 2.3)]);
            line((0.4, 2.3), (3.8, 2.3));
        }
        SymbolIcon::Pin => {
            line((-3.2, -4.8), (3.2, -4.8));
            poly(&[(-2.3, -4.8), (-3.2, -0.4), (-4.6, 0.8), (4.6, 0.8), (3.2, -0.4), (2.3, -4.8)]);
            line((0.0, 0.8), (0.0, 5.4));
        }
        SymbolIcon::Eye => {
            poly(&[
                (-6.2, 0.0),
                (-3.8, -3.2),
                (0.0, -4.2),
                (3.8, -3.2),
                (6.2, 0.0),
                (3.8, 3.2),
                (0.0, 4.2),
                (-3.8, 3.2),
                (-6.2, 0.0),
            ]);
            p.circle_stroke(c, 1.9_f32, st);
        }
        SymbolIcon::EyeOff => {
            poly(&[
                (-6.0, 0.0),
                (-3.6, -2.8),
                (0.0, -3.8),
                (3.6, -2.8),
                (6.0, 0.0),
            ]);
            poly(&[
                (-4.2, 2.2),
                (0.0, 3.8),
                (4.2, 2.2),
            ]);
            line((-5.2, -5.0), (5.2, 5.0));
        }
        SymbolIcon::Refresh => {
            poly(&[
                (4.8, -1.6),
                (3.8, -3.8),
                (1.2, -4.9),
                (-2.0, -4.6),
                (-4.4, -2.6),
                (-5.0, 0.6),
                (-3.6, 3.6),
                (-0.6, 5.0),
                (2.8, 4.2),
                (4.4, 2.2),
            ]);
            poly(&[(2.0, -1.6), (4.8, -1.6), (4.8, -4.4)]);
        }
        SymbolIcon::Search => {
            p.circle_stroke(Pos2::new(c.x - 1.2, c.y - 1.2), 3.9_f32, st);
            line((1.7, 1.7), (5.0, 5.0));
        }
        SymbolIcon::DockTop => {
            let r = Rect::from_center_size(c, egui::vec2(12.2, 10.6));
            p.rect_stroke(r, Rounding::same(2.0), st);
            p.rect_filled(
                Rect::from_min_max(Pos2::new(r.left() + 1.5, r.top() + 1.5), Pos2::new(r.right() - 1.5, r.top() + 4.0)),
                Rounding::same(1.0),
                color,
            );
        }
        SymbolIcon::DockBottom => {
            let r = Rect::from_center_size(c, egui::vec2(12.2, 10.6));
            p.rect_stroke(r, Rounding::same(2.0), st);
            p.rect_filled(
                Rect::from_min_max(Pos2::new(r.left() + 1.5, r.bottom() - 4.0), Pos2::new(r.right() - 1.5, r.bottom() - 1.5)),
                Rounding::same(1.0),
                color,
            );
        }
        SymbolIcon::DockLeft => {
            let r = Rect::from_center_size(c, egui::vec2(12.2, 10.6));
            p.rect_stroke(r, Rounding::same(2.0), st);
            p.rect_filled(
                Rect::from_min_max(Pos2::new(r.left() + 1.5, r.top() + 1.5), Pos2::new(r.left() + 4.4, r.bottom() - 1.5)),
                Rounding::same(1.0),
                color,
            );
        }
    }
}

/// Uniform height (34px) primary/secondary action button with exact vertical centering.
pub fn action_button(ui: &mut Ui, label: &str, primary: bool) -> egui::Response {
    action_icon_button_inner(ui, None, label, primary)
}

/// Uniform height (34px) action button with a crisp aligned modern vector icon.
pub fn action_icon_button(ui: &mut Ui, icon: SymbolIcon, label: &str, primary: bool) -> egui::Response {
    action_icon_button_inner(ui, Some(icon), label, primary)
}

fn action_icon_button_inner(
    ui: &mut Ui,
    icon: Option<SymbolIcon>,
    label: &str,
    primary: bool,
) -> egui::Response {
    let font_id = egui::FontId::proportional(12.5);
    let text_color = if primary {
        Color32::WHITE
    } else {
        ThemeTokens::TEXT_PRIMARY
    };
    let galley = ui
        .painter()
        .layout_no_wrap(label.to_string(), font_id, text_color);

    let icon_space = if icon.is_some() { 18.0 } else { 0.0 };
    let desired_w = (galley.size().x + icon_space + 22.0).max(58.0);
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
        } else if hovered {
            ThemeTokens::BORDER_STRONG
        } else {
            ThemeTokens::BORDER_SUBTLE
        };

        let p = ui.painter();
        p.rect(
            rect,
            Rounding::same(ThemeTokens::RADIUS_BUTTON),
            fill,
            Stroke::new(1.0_f32, border),
        );

        let content_w = icon_space + galley.size().x;
        let start_x = rect.center().x - content_w * 0.5;
        let cy = rect.center().y;

        if let Some(ic) = icon {
            let ic_color = if primary {
                Color32::WHITE
            } else {
                ThemeTokens::TEXT_SECONDARY
            };
            draw_symbol(p, ic, Pos2::new(start_x + 6.5, cy), ic_color, 1.5_f32);
        }

        let text_pos = Pos2::new(start_x + icon_space, cy - galley.size().y * 0.5);
        p.galley(text_pos, galley, text_color);
    }

    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Crisp mathematically-centered modern vector icon button.
pub fn symbol_button(
    ui: &mut Ui,
    icon: SymbolIcon,
    enabled: bool,
    size_px: f32,
) -> egui::Response {
    symbol_button_inner(ui, icon, enabled, false, size_px)
}

/// Toggleable vector icon button showing active accent border & tint.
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
            ThemeTokens::SURFACE_ACTIVE_SOFT
        } else if hovered {
            ThemeTokens::SURFACE_HOVER
        } else {
            Color32::TRANSPARENT
        };
        let stroke_color = if !enabled {
            Color32::from_rgb(66, 77, 94)
        } else if active {
            ThemeTokens::ACCENT_COBALT_LIGHT
        } else if hovered {
            ThemeTokens::TEXT_PRIMARY
        } else {
            ThemeTokens::TEXT_SECONDARY
        };

        let p = ui.painter();
        if active || hovered {
            let border = if active {
                Color32::from_rgba_premultiplied(59, 130, 246, 130)
            } else {
                ThemeTokens::BORDER_SUBTLE
            };
            p.rect(
                rect,
                Rounding::same(ThemeTokens::RADIUS_BUTTON),
                fill,
                Stroke::new(1.0_f32, border),
            );
        }

        draw_symbol(p, icon, rect.center(), stroke_color, 1.5_f32);
    }

    if enabled && resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp
}

/// Paints a crisp modern two-tone layered folder glyph.
fn draw_layered_folder(p: &Painter, x: f32, cy: f32, accent: Color32, scale: f32) {
    let w = 14.5 * scale;
    let h = 10.5 * scale;
    let top = cy - h * 0.52;

    // Back tab
    let tab = Rect::from_min_size(Pos2::new(x, top - 2.0 * scale), egui::vec2(6.6 * scale, 4.2 * scale));
    p.rect_filled(tab, Rounding::same(1.5 * scale), accent);

    // Body fill with darker depth tone
    let body = Rect::from_min_size(Pos2::new(x, top + 0.6 * scale), egui::vec2(w, h * 0.86));
    let body_fill = Color32::from_rgba_premultiplied(
        ((accent.r() as u16 * 195) / 255) as u8,
        ((accent.g() as u16 * 195) / 255) as u8,
        ((accent.b() as u16 * 195) / 255) as u8,
        228,
    );
    p.rect_filled(body, Rounding::same(2.4 * scale), body_fill);

    // Subtle top specular highlight rim
    p.line_segment(
        [
            Pos2::new(body.left() + 2.0 * scale, body.top() + 0.8 * scale),
            Pos2::new(body.right() - 2.0 * scale, body.top() + 0.8 * scale),
        ],
        Stroke::new(0.8_f32, Color32::from_rgba_premultiplied(255, 255, 255, 78)),
    );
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
        (galley.size().x + 46.0).clamp(88.0, 178.0)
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
            ThemeTokens::BORDER_STRONG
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

        let icon_x = rect.left() + 11.0;
        draw_layered_folder(p, icon_x, rect.center().y, accent, 1.0);

        let text_x = icon_x + 22.0;
        let text_clip = Rect::from_min_max(
            Pos2::new(text_x, rect.top()),
            Pos2::new(rect.right() - 10.0, rect.bottom()),
        );
        let text_pos = Pos2::new(text_x, rect.center().y - galley.size().y * 0.5);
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

fn is_code_file(name: &str) -> bool {
    let lower = name.to_ascii_lowercase();
    [
        ".rs", ".ts", ".tsx", ".js", ".jsx", ".toml", ".json", ".yaml", ".yml", ".css", ".html",
        ".py", ".go", ".sh", ".ps1", ".sql",
    ]
    .iter()
    .any(|ext| lower.ends_with(ext))
}

/// Vector-painted explorer row with distinct modern file-type icons & exact column alignment.
pub fn explorer_row(
    ui: &mut Ui,
    name: &str,
    is_dir: bool,
    size_label: &str,
    modified_label: &str,
    selected: bool,
) -> egui::Response {
    let row_w = ui.available_width().max(260.0);
    let (rect, resp) = ui.allocate_exact_size(egui::vec2(row_w, 33.0), Sense::click());

    if ui.is_rect_visible(rect) {
        let hovered = resp.hovered();
        let p = ui.painter();

        if selected {
            p.rect_filled(rect, Rounding::same(7.0), ThemeTokens::SURFACE_HOVER);
            p.rect_stroke(
                rect,
                Rounding::same(7.0),
                Stroke::new(1.0_f32, Color32::from_rgba_premultiplied(59, 130, 246, 95)),
            );
        } else if hovered {
            p.rect_filled(
                rect,
                Rounding::same(7.0),
                Color32::from_rgba_premultiplied(255, 255, 255, 11),
            );
        }

        let cy = rect.center().y;
        let icon_x = rect.left() + 10.0;

        if is_dir {
            draw_layered_folder(p, icon_x, cy, ThemeTokens::ACCENT_COBALT_LIGHT, 0.94);
        } else {
            let doc = Rect::from_min_size(Pos2::new(icon_x + 1.5, cy - 6.5), egui::vec2(10.5, 13.0));
            let is_code = is_code_file(name);
            let doc_stroke = if is_code {
                Color32::from_rgb(125, 211, 252)
            } else {
                ThemeTokens::TEXT_MUTED
            };
            p.rect_stroke(doc, Rounding::same(2.0), Stroke::new(1.2_f32, doc_stroke));
            // Folded top-right corner accent
            p.line_segment(
                [Pos2::new(doc.right() - 3.5, doc.top()), Pos2::new(doc.right(), doc.top() + 3.5)],
                Stroke::new(1.0_f32, doc_stroke),
            );
            if is_code {
                // Crisp `< >` glyph inside code file icon
                let st = Stroke::new(1.0_f32, doc_stroke);
                p.line_segment([Pos2::new(doc.left() + 3.8, cy + 0.0), Pos2::new(doc.left() + 2.3, cy + 1.6)], st);
                p.line_segment([Pos2::new(doc.left() + 2.3, cy + 1.6), Pos2::new(doc.left() + 3.8, cy + 3.2)], st);
                p.line_segment([Pos2::new(doc.right() - 3.8, cy + 0.0), Pos2::new(doc.right() - 2.3, cy + 1.6)], st);
                p.line_segment([Pos2::new(doc.right() - 2.3, cy + 1.6), Pos2::new(doc.right() - 3.8, cy + 3.2)], st);
            } else {
                let st = Stroke::new(1.0_f32, doc_stroke);
                p.line_segment([Pos2::new(doc.left() + 2.6, cy + 0.0), Pos2::new(doc.right() - 2.6, cy + 0.0)], st);
                p.line_segment([Pos2::new(doc.left() + 2.6, cy + 3.0), Pos2::new(doc.right() - 3.8, cy + 3.0)], st);
            }
        }

        // Fixed right-aligned tabular columns matching header row exactly
        let mono_font = egui::FontId::monospace(11.0);
        let date_col_right = rect.right() - 10.0;
        let date_galley =
            p.layout_no_wrap(modified_label.to_string(), mono_font.clone(), ThemeTokens::TEXT_MUTED);
        p.galley(
            Pos2::new(date_col_right - date_galley.size().x, cy - date_galley.size().y * 0.5),
            date_galley,
            ThemeTokens::TEXT_MUTED,
        );

        let size_col_right = date_col_right - 106.0;
        if !size_label.is_empty() {
            let size_galley =
                p.layout_no_wrap(size_label.to_string(), mono_font, ThemeTokens::TEXT_MUTED);
            p.galley(
                Pos2::new(size_col_right - size_galley.size().x, cy - size_galley.size().y * 0.5),
                size_galley,
                ThemeTokens::TEXT_MUTED,
            );
        }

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
        let name_x = icon_x + 23.0;
        let name_clip = Rect::from_min_max(
            Pos2::new(name_x, rect.top()),
            Pos2::new((size_col_right - 68.0).max(name_x + 48.0), rect.bottom()),
        );
        p.with_clip_rect(name_clip).galley(
            Pos2::new(name_x, cy - name_galley.size().y * 0.5),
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
        for col_dx in [-2.6_f32, 2.6_f32] {
            for row_dy in [-5.2_f32, 0.0_f32, 5.2_f32] {
                ui.painter()
                    .circle_filled(Pos2::new(cx + col_dx, cy + row_dy), 1.25_f32, color);
            }
        }
    }
    if resp.hovered() {
        ui.ctx().set_cursor_icon(egui::CursorIcon::Grab);
    }
    resp
}

/// Reusable single-line search input with embedded Search icon and clean clear action.
pub fn search_input(ui: &mut Ui, query: &mut String, hint: &str) {
    let total_w = (ui.available_width() - 210.0).clamp(150.0, 260.0);
    let (frame_rect, _) = ui.allocate_exact_size(egui::vec2(total_w, 30.0), Sense::hover());

    if ui.is_rect_visible(frame_rect) {
        let p = ui.painter();
        p.rect(
            frame_rect,
            Rounding::same(ThemeTokens::RADIUS_BUTTON),
            ThemeTokens::SURFACE_INPUT,
            Stroke::new(1.0_f32, ThemeTokens::BORDER_SUBTLE),
        );
        draw_symbol(
            p,
            SymbolIcon::Search,
            Pos2::new(frame_rect.left() + 14.0, frame_rect.center().y),
            ThemeTokens::TEXT_MUTED,
            1.4_f32,
        );
    }

    let edit_rect = Rect::from_min_max(
        Pos2::new(frame_rect.left() + 26.0, frame_rect.top() + 5.5),
        Pos2::new(
            frame_rect.right() - if query.is_empty() { 8.0 } else { 28.0 },
            frame_rect.bottom() - 3.5,
        ),
    );
    ui.put(
        edit_rect,
        egui::TextEdit::singleline(query)
            .frame(false)
            .hint_text(hint),
    );

    if !query.is_empty() {
        let clear_rect = Rect::from_center_size(
            Pos2::new(frame_rect.right() - 14.0, frame_rect.center().y),
            egui::vec2(22.0, 22.0),
        );
        if ui
            .put(clear_rect, |ui: &mut Ui| symbol_button(ui, SymbolIcon::Close, true, 22.0))
            .clicked()
        {
            query.clear();
        }
    }
}
