use egui::{Color32, Frame, Margin, Rounding, Stroke, Visuals};

/// Global styling tokens for FolderDock native headless dock UI.
pub struct ThemeTokens;

impl ThemeTokens {
    pub const SURFACE_DOCK: Color32 = Color32::from_rgba_premultiplied(19, 24, 33, 242);
    pub const SURFACE_PRIMARY: Color32 = Color32::from_rgba_premultiplied(19, 24, 34, 248);
    pub const SURFACE_ELEVATED: Color32 = Color32::from_rgb(30, 36, 48);
    pub const SURFACE_HOVER: Color32 = Color32::from_rgb(40, 48, 62);
    pub const BORDER_HAIRLINE: Color32 = Color32::from_rgba_premultiplied(28, 28, 28, 28);

    pub const TEXT_PRIMARY: Color32 = Color32::from_rgb(241, 245, 249);
    pub const TEXT_SECONDARY: Color32 = Color32::from_rgb(148, 163, 184);
    pub const TEXT_MUTED: Color32 = Color32::from_rgb(100, 116, 139);

    pub const ACCENT_COBALT: Color32 = Color32::from_rgb(59, 130, 246);
    pub const ACCENT_AMBER: Color32 = Color32::from_rgb(245, 158, 11);
    pub const ACCENT_EMERALD: Color32 = Color32::from_rgb(22, 163, 74);
    pub const ACCENT_CRIMSON: Color32 = Color32::from_rgb(220, 38, 38);

    pub const RADIUS_DOCK: f32 = 14.0;
    pub const RADIUS_BUTTON: f32 = 8.0;

    pub const DOCK_WIDTH: f32 = 880.0;
    pub const DOCK_HEIGHT: f32 = 54.0;
    pub const DOCK_LEFT_WIDTH: f32 = 216.0;
    pub const DOCK_LEFT_HEIGHT: f32 = 460.0;
    pub const EXPLORER_HEIGHT: f32 = 420.0;
    pub const EXPLORER_LEFT_WIDTH: f32 = 560.0;
    pub const DOCK_GAP: f32 = 8.0;

    pub fn apply_global_style(ctx: &egui::Context) {
        let mut visuals = Visuals::dark();
        visuals.panel_fill = Color32::TRANSPARENT;
        visuals.window_fill = Self::SURFACE_PRIMARY;
        visuals.window_stroke = Stroke::new(1.0_f32, Self::BORDER_HAIRLINE);
        visuals.window_rounding = Rounding::same(Self::RADIUS_DOCK);

        visuals.widgets.noninteractive.bg_fill = Self::SURFACE_PRIMARY;
        visuals.widgets.noninteractive.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_SECONDARY);
        visuals.widgets.noninteractive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.inactive.bg_fill = Self::SURFACE_ELEVATED;
        visuals.widgets.inactive.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_PRIMARY);
        visuals.widgets.inactive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.hovered.bg_fill = Self::SURFACE_HOVER;
        visuals.widgets.hovered.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_PRIMARY);
        visuals.widgets.hovered.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.active.bg_fill = Self::ACCENT_COBALT;
        visuals.widgets.active.fg_stroke = Stroke::new(1.0_f32, Color32::WHITE);
        visuals.widgets.active.rounding = Rounding::same(Self::RADIUS_BUTTON);

        let mut style = (*ctx.style()).clone();
        style.visuals = visuals;
        style.spacing.item_spacing = egui::vec2(8.0, 6.0);
        style.spacing.window_margin = Margin::same(10.0);
        ctx.set_style(style);
    }

    pub fn dock_frame() -> Frame {
        Frame::none()
            .fill(Self::SURFACE_DOCK)
            .stroke(Stroke::new(1.0_f32, Self::BORDER_HAIRLINE))
            .rounding(Rounding::same(Self::RADIUS_DOCK))
            .inner_margin(Margin::symmetric(12.0, 8.0))
    }

    pub fn explorer_frame() -> Frame {
        Frame::none()
            .fill(Self::SURFACE_PRIMARY)
            .stroke(Stroke::new(1.0_f32, Self::BORDER_HAIRLINE))
            .rounding(Rounding::same(Self::RADIUS_DOCK))
            .inner_margin(Margin::same(12.0))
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
