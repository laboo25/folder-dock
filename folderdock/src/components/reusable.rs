use crate::theme::ThemeTokens;
use egui::{Color32, RichText, Ui};

/// Reusable primary/secondary action button with consistent padding and stroke.
pub fn action_button(ui: &mut Ui, label: &str, primary: bool) -> egui::Response {
    let fill = if primary {
        ThemeTokens::ACCENT_COBALT
    } else {
        ThemeTokens::SURFACE_ELEVATED
    };
    let text_color = if primary {
        Color32::WHITE
    } else {
        ThemeTokens::TEXT_PRIMARY
    };

    let btn = egui::Button::new(RichText::new(label).color(text_color).size(12.5))
        .fill(fill)
        .stroke(egui::Stroke::new(1.0_f32, ThemeTokens::BORDER_HAIRLINE))
        .min_size(egui::vec2(0.0, 28.0));

    ui.add(btn)
}

/// Reusable dock folder button returning the response (and its screen rect for relative popups).
pub fn icon_badge_button(
    ui: &mut Ui,
    label: &str,
    accent: Color32,
    active: bool,
) -> egui::Response {
    let fill = if active {
        ThemeTokens::SURFACE_HOVER
    } else {
        ThemeTokens::SURFACE_ELEVATED
    };
    let stroke_color = if active {
        accent
    } else {
        ThemeTokens::BORDER_HAIRLINE
    };

    let btn = egui::Button::new(
        RichText::new(format!("■  {}", label))
            .color(if active { Color32::WHITE } else { ThemeTokens::TEXT_PRIMARY })
            .size(13.0),
    )
    .fill(fill)
    .stroke(egui::Stroke::new(if active { 1.5_f32 } else { 1.0_f32 }, stroke_color))
    .min_size(egui::vec2(0.0, 34.0));

    ui.add(btn)
}

/// Reusable single-line search input with clear button.
pub fn search_input(ui: &mut Ui, query: &mut String, hint: &str) {
    ui.horizontal(|ui| {
        let edit = egui::TextEdit::singleline(query)
            .hint_text(hint)
            .desired_width(ui.available_width() - 28.0);
        ui.add(edit);
        if !query.is_empty() && ui.small_button("×").clicked() {
            query.clear();
        }
    });
}
