use egui::{Color32, Margin, Rounding, Stroke, Visuals};

/// Global styling tokens for FolderDock native UI.
/// Keeps all surface, text, border, and accent colors in a single place.
pub struct ThemeTokens;

impl ThemeTokens {
    pub const CANVAS_BG: Color32 = Color32::from_rgb(14, 17, 23);
    pub const SURFACE_PRIMARY: Color32 = Color32::from_rgb(22, 27, 34);
    pub const SURFACE_ELEVATED: Color32 = Color32::from_rgb(30, 36, 46);
    pub const SURFACE_HOVER: Color32 = Color32::from_rgb(39, 47, 59);
    pub const BORDER_HAIRLINE: Color32 = Color32::from_rgb(48, 56, 69);

    pub const TEXT_PRIMARY: Color32 = Color32::from_rgb(240, 244, 248);
    pub const TEXT_SECONDARY: Color32 = Color32::from_rgb(154, 165, 180);
    pub const TEXT_MUTED: Color32 = Color32::from_rgb(107, 118, 134);

    pub const ACCENT_COBALT: Color32 = Color32::from_rgb(59, 130, 246);
    pub const ACCENT_AMBER: Color32 = Color32::from_rgb(245, 158, 11);
    pub const ACCENT_EMERALD: Color32 = Color32::from_rgb(22, 163, 74);
    pub const ACCENT_CRIMSON: Color32 = Color32::from_rgb(220, 38, 38);

    pub const RADIUS_POPUP: f32 = 12.0;
    pub const RADIUS_BUTTON: f32 = 8.0;
    pub const BAR_HEIGHT: f32 = 54.0;
    pub const POPUP_WIDTH: f32 = 480.0;
    pub const POPUP_HEIGHT: f32 = 420.0;

    pub fn apply_global_style(ctx: &egui::Context) {
        let mut visuals = Visuals::dark();
        visuals.panel_fill = Self::CANVAS_BG;
        visuals.window_fill = Self::SURFACE_PRIMARY;
        visuals.window_stroke = Stroke::new(1.0, Self::BORDER_HAIRLINE);
        visuals.window_rounding = Rounding::same(Self::RADIUS_POPUP);

        visuals.widgets.noninteractive.bg_fill = Self::SURFACE_PRIMARY;
        visuals.widgets.noninteractive.fg_stroke = Stroke::new(1.0, Self::TEXT_SECONDARY);
        visuals.widgets.noninteractive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.inactive.bg_fill = Self::SURFACE_ELEVATED;
        visuals.widgets.inactive.fg_stroke = Stroke::new(1.0, Self::TEXT_PRIMARY);
        visuals.widgets.inactive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.hovered.bg_fill = Self::SURFACE_HOVER;
        visuals.widgets.hovered.fg_stroke = Stroke::new(1.0, Self::TEXT_PRIMARY);
        visuals.widgets.hovered.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.active.bg_fill = Self::ACCENT_COBALT;
        visuals.widgets.active.fg_stroke = Stroke::new(1.0, Color32::WHITE);
        visuals.widgets.active.rounding = Rounding::same(Self::RADIUS_BUTTON);

        let mut style = (*ctx.style()).clone();
        style.visuals = visuals;
        style.spacing.item_spacing = egui::vec2(8.0, 6.0);
        style.spacing.window_margin = Margin::same(12.0);
        ctx.set_style(style);
    }

    pub fn parse_accent(hex: &str) -> Color32 {
        match hex {
            "amber" => Self::ACCENT_AMBER,
            "emerald" => Self::ACCENT_EMERALD,
            "crimson" => Self::ACCENT_CRIMSON,
            _ => Self::ACCENT_COBALT,
        }
    }
}
