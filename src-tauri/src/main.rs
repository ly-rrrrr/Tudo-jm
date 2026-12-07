#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    LogicalSize, Manager, Size,
};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

static IS_PINNED: AtomicBool = AtomicBool::new(false);
static AUTO_HIDE_ON_BLUR: AtomicBool = AtomicBool::new(false);

#[tauri::command]
fn set_pinned(window: tauri::WebviewWindow, pinned: bool) -> Result<bool, String> {
    IS_PINNED.store(pinned, Ordering::SeqCst);
    window
        .set_always_on_top(pinned)
        .map_err(|e| e.to_string())?;
    Ok(pinned)
}

#[tauri::command]
fn set_auto_hide(enabled: bool) {
    AUTO_HIDE_ON_BLUR.store(enabled, Ordering::SeqCst);
}

#[tauri::command]
fn set_mini_mode(
    window: tauri::WebviewWindow,
    mini: bool,
    normal_height: Option<f64>,
) -> Result<(), String> {
    let scale = window.scale_factor().unwrap_or(1.0);
    let current_width = window
        .outer_size()
        .map(|s| s.width as f64 / scale)
        .unwrap_or(396.0);

    let target_height = if mini {
        192.0
    } else {
        normal_height.unwrap_or(584.0).max(420.0)
    };

    let min_h = if mini { 172.0 } else { 380.0 };
    let _ = window.set_min_size(Some(Size::Logical(LogicalSize::new(330.0, min_h))));
    window
        .set_size(Size::Logical(LogicalSize::new(current_width, target_height)))
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn hide_window(window: tauri::WebviewWindow) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())
}

#[tauri::command]
fn start_drag(window: tauri::WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            set_pinned,
            set_auto_hide,
            set_mini_mode,
            hide_window,
            start_drag
        ])
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        toggle_window(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            let primary_shortcut =
                Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyT);
            let backup_shortcut =
                Shortcut::new(Some(Modifiers::ALT | Modifiers::SHIFT), Code::KeyT);

            let hotkey_label = match app.global_shortcut().register(primary_shortcut) {
                Ok(_) => {
                    println!("[Tudo] 全局快捷键已就绪: Ctrl + Shift + T");
                    "Ctrl+Shift+T"
                }
                Err(err) => {
                    eprintln!(
                        "[Tudo] Ctrl+Shift+T 被其他程序占用 ({}), 尝试备用快捷键 Alt+Shift+T",
                        err
                    );
                    let _ = app.global_shortcut().register(backup_shortcut);
                    println!("[Tudo] 备用全局快捷键已启用: Alt + Shift + T");
                    "Alt+Shift+T"
                }
            };

            let show_label = format!("显示 / 隐藏 ({})", hotkey_label);
            let tooltip_label = format!("Tudo — 轻甜待办便签 ({})", hotkey_label);

            let show_hide =
                MenuItem::with_id(app, "show-hide", &show_label, true, None::<&str>)?;
            let pin_item =
                MenuItem::with_id(app, "toggle-pin", "置顶 / 取消置顶", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "退出 Tudo", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_hide, &pin_item, &quit])?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip(&tooltip_label)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show-hide" => toggle_window(app),
                    "toggle-pin" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let next = !IS_PINNED.load(Ordering::SeqCst);
                            IS_PINNED.store(next, Ordering::SeqCst);
                            let _ = w.set_always_on_top(next);
                            let _ = w.show();
                            let _ = w.set_focus();
                            let js = format!(
                                "window.dispatchEvent(new CustomEvent('tudo-pin-sync', {{ detail: {} }}))",
                                next
                            );
                            let _ = w.eval(&js);
                        }
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_window(tray.app_handle());
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }

            let _tray = tray_builder.build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                let _ = window.hide();
                api.prevent_close();
            }
            tauri::WindowEvent::Focused(false) => {
                if AUTO_HIDE_ON_BLUR.load(Ordering::SeqCst) && !IS_PINNED.load(Ordering::SeqCst) {
                    let _ = window.hide();
                }
            }
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("error launching Tudo");
}

fn toggle_window(app: &tauri::AppHandle) {
    let Some(w) = app.get_webview_window("main") else {
        return;
    };

    let visible = w.is_visible().unwrap_or(false);
    let focused = w.is_focused().unwrap_or(false);

    if visible && focused {
        let _ = w.hide();
    } else {
        let pinned = IS_PINNED.load(Ordering::SeqCst);
        let _ = w.unminimize();
        let _ = w.show();
        // Pulse topmost when unpinned so Windows reliably brings the floating widget
        // above the active foreground window upon global hotkey wakeup.
        if !pinned {
            let _ = w.set_always_on_top(true);
            let _ = w.set_always_on_top(false);
        }
        let _ = w.set_focus();
        let _ = w.eval("window.dispatchEvent(new CustomEvent('tudo-wakeup'))");
    }
}
