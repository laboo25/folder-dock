use egui::{Color32, FontData, FontDefinitions, FontFamily, Frame, Margin, Rounding, Stroke, Visuals};

/// Global styling tokens for FolderDock native headless dock UI.
pub struct ThemeTokens;

impl ThemeTokens {
    pub const SURFACE_DOCK: Color32 = Color32::from_rgba_premultiplied(14, 18, 26, 244);
    pub const SURFACE_PRIMARY: Color32 = Color32::from_rgba_premultiplied(16, 21, 30, 250);
    pub const SURFACE_INPUT: Color32 = Color32::from_rgb(12, 16, 24);
    pub const SURFACE_TILE: Color32 = Color32::from_rgba_premultiplied(28, 35, 48, 210);
    pub const SURFACE_ELEVATED: Color32 = Color32::from_rgb(29, 36, 49);
    pub const SURFACE_HOVER: Color32 = Color32::from_rgb(39, 49, 66);
    pub const SURFACE_ACTIVE_SOFT: Color32 = Color32::from_rgba_premultiplied(59, 130, 246, 36);

    pub const BORDER_HAIRLINE: Color32 = Color32::from_rgba_premultiplied(255, 255, 255, 26);
    pub const BORDER_SUBTLE: Color32 = Color32::from_rgba_premultiplied(255, 255, 255, 16);
    pub const BORDER_STRONG: Color32 = Color32::from_rgba_premultiplied(255, 255, 255, 42);

    pub const TEXT_PRIMARY: Color32 = Color32::from_rgb(241, 245, 249);
    pub const TEXT_SECONDARY: Color32 = Color32::from_rgb(174, 186, 204);
    pub const TEXT_MUTED: Color32 = Color32::from_rgb(112, 125, 145);

    pub const ACCENT_COBALT: Color32 = Color32::from_rgb(59, 130, 246);
    pub const ACCENT_COBALT_LIGHT: Color32 = Color32::from_rgb(96, 165, 250);
    pub const ACCENT_COBALT_HOVER: Color32 = Color32::from_rgb(37, 99, 235);
    pub const ACCENT_AMBER: Color32 = Color32::from_rgb(245, 158, 11);
    pub const ACCENT_EMERALD: Color32 = Color32::from_rgb(34, 197, 94);
    pub const ACCENT_CRIMSON: Color32 = Color32::from_rgb(239, 68, 68);

    pub const RADIUS_DOCK: f32 = 14.0;
    pub const RADIUS_BUTTON: f32 = 8.0;

    pub const DOCK_MIN_WIDTH: f32 = 410.0;
    pub const DOCK_MAX_WIDTH: f32 = 980.0;
    pub const DOCK_HEIGHT: f32 = 54.0;
    pub const DOCK_LEFT_WIDTH: f32 = 224.0;
    pub const DOCK_LEFT_HEIGHT: f32 = 448.0;
    pub const EXPLORER_MIN_WIDTH: f32 = 600.0;
    pub const EXPLORER_HEIGHT: f32 = 428.0;
    pub const EXPLORER_LEFT_WIDTH: f32 = 600.0;
    pub const DOCK_GAP: f32 = 8.0;

    pub fn apply_global_style(ctx: &egui::Context) {
        Self::configure_fonts(ctx);

        let mut visuals = Visuals::dark();
        visuals.panel_fill = Color32::TRANSPARENT;
        visuals.window_fill = Self::SURFACE_PRIMARY;
        visuals.extreme_bg_color = Self::SURFACE_INPUT;
        visuals.faint_bg_color = Color32::from_rgb(20, 26, 38);
        visuals.window_stroke = Stroke::new(1.0_f32, Self::BORDER_HAIRLINE);
        visuals.window_rounding = Rounding::same(Self::RADIUS_DOCK);
        visuals.selection.bg_fill = Color32::from_rgba_premultiplied(59, 130, 246, 72);
        visuals.selection.stroke = Stroke::new(1.0_f32, Self::ACCENT_COBALT);

        visuals.widgets.noninteractive.bg_fill = Self::SURFACE_PRIMARY;
        visuals.widgets.noninteractive.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_SECONDARY);
        visuals.widgets.noninteractive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.inactive.bg_fill = Self::SURFACE_ELEVATED;
        visuals.widgets.inactive.bg_stroke = Stroke::new(1.0_f32, Self::BORDER_SUBTLE);
        visuals.widgets.inactive.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_PRIMARY);
        visuals.widgets.inactive.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.hovered.bg_fill = Self::SURFACE_HOVER;
        visuals.widgets.hovered.bg_stroke = Stroke::new(1.0_f32, Self::BORDER_STRONG);
        visuals.widgets.hovered.fg_stroke = Stroke::new(1.0_f32, Self::TEXT_PRIMARY);
        visuals.widgets.hovered.rounding = Rounding::same(Self::RADIUS_BUTTON);

        visuals.widgets.active.bg_fill = Self::ACCENT_COBALT;
        visuals.widgets.active.bg_stroke = Stroke::new(1.0_f32, Self::ACCENT_COBALT);
        visuals.widgets.active.fg_stroke = Stroke::new(1.0_f32, Color32::WHITE);
        visuals.widgets.active.rounding = Rounding::same(Self::RADIUS_BUTTON);

        let mut style = (*ctx.style()).clone();
        style.visuals = visuals;
        style.spacing.item_spacing = egui::vec2(6.0, 6.0);
        style.spacing.button_padding = egui::vec2(10.0, 6.0);
        style.spacing.window_margin = Margin::same(10.0);
        ctx.set_style(style);
    }

    fn configure_fonts(ctx: &egui::Context) {
        let mut fonts = FontDefinitions::default();

        // Prefer modern Windows 11 / system UI & monospace fonts when present
        let ui_font_candidates = [
            "C:\\Windows\\Fonts\\segoeui.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ];
        for path in ui_font_candidates {
            if let Ok(bytes) = std::fs::read(path) {
                fonts
                    .font_data
                    .insert("sys_ui".to_owned(), FontData::from_owned(bytes));
                fonts
                    .families
                    .entry(FontFamily::Proportional)
                    .or_default()
                    .insert(0, "sys_ui".to_owned());
                break;
            }
        }

        let mono_font_candidates = [
            "C:\\Windows\\Fonts\\consola.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ];
        for path in mono_font_candidates {
            if let Ok(bytes) = std::fs::read(path) {
                fonts
                    .font_data
                    .insert("sys_mono".to_owned(), FontData::from_owned(bytes));
                fonts
                    .families
                    .entry(FontFamily::Monospace)
                    .or_default()
                    .insert(0, "sys_mono".to_owned());
                break;
            }
        }

        ctx.set_fonts(fonts);
    }

    pub fn dock_frame() -> Frame {
        Frame::none()
            .fill(Self::SURFACE_DOCK)
            .stroke(Stroke::new(1.0_f32, Self::BORDER_HAIRLINE))
            .rounding(Rounding::same(Self::RADIUS_DOCK))
            .inner_margin(Margin::symmetric(12.0, 10.0))
    }

    pub fn explorer_frame() -> Frame {
        Frame::none()
            .fill(Self::SURFACE_PRIMARY)
            .stroke(Stroke::new(1.0_f32, Self::BORDER_HAIRLINE))
            .rounding(Rounding::same(Self::RADIUS_DOCK))
            .inner_margin(Margin::same(14.0))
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
