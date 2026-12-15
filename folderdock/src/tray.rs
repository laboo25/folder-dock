use crate::version;
use std::sync::mpsc::{self, Receiver};
use tray_icon::menu::{Menu, MenuEvent, MenuId, MenuItem, PredefinedMenuItem};
use tray_icon::{Icon, MouseButton, MouseButtonState, TrayIcon, TrayIconBuilder, TrayIconEvent};

pub enum TrayAction {
    ToggleVisibility,
    AddFolder,
    Quit,
}

pub struct TrayController {
    _tray_icon: Option<TrayIcon>,
    rx: Receiver<TrayAction>,
}

impl TrayController {
    pub fn init(ctx: &egui::Context) -> Self {
        let (tx, rx) = mpsc::channel();

        let toggle_item = MenuItem::new("Show / Hide Dock", true, None);
        let add_item = MenuItem::new("Add Working Folder...", true, None);
        let quit_item = MenuItem::new("Quit FolderDock", true, None);

        let toggle_id: MenuId = toggle_item.id().clone();
        let add_id: MenuId = add_item.id().clone();
        let quit_id: MenuId = quit_item.id().clone();

        let menu = Menu::new();
        let _ = menu.append_items(&[
            &toggle_item,
            &add_item,
            &PredefinedMenuItem::separator(),
            &quit_item,
        ]);

        let icon_rgba = include_bytes!("../assets/icon.rgba").to_vec();
        let tray_icon = Icon::from_rgba(icon_rgba, 64, 64).ok().and_then(|icon| {
            TrayIconBuilder::new()
                .with_menu(Box::new(menu))
                .with_tooltip(format!("{} {}", version::APP_NAME, version::display_version()))
                .with_icon(icon)
                .build()
                .ok()
        });

        let tx_menu = tx.clone();
        let ctx_menu = ctx.clone();
        MenuEvent::set_event_handler(Some(move |event: MenuEvent| {
            if event.id == toggle_id {
                let _ = tx_menu.send(TrayAction::ToggleVisibility);
                ctx_menu.request_repaint();
            } else if event.id == add_id {
                let _ = tx_menu.send(TrayAction::AddFolder);
                ctx_menu.request_repaint();
            } else if event.id == quit_id {
                let _ = tx_menu.send(TrayAction::Quit);
                ctx_menu.request_repaint();
            }
        }));

        let tx_click = tx;
        let ctx_click = ctx.clone();
        TrayIconEvent::set_event_handler(Some(move |event: TrayIconEvent| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let _ = tx_click.send(TrayAction::ToggleVisibility);
                ctx_click.request_repaint();
            }
        }));

        Self {
            _tray_icon: tray_icon,
            rx,
        }
    }

    pub fn poll_actions(&self) -> Vec<TrayAction> {
        let mut actions = Vec::new();
        while let Ok(act) = self.rx.try_recv() {
            actions.push(act);
        }
        actions
    }
}
