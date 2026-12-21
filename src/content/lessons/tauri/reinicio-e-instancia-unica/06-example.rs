tauri::RunEvent::Reopen { has_visible_windows, .. } => {
    if !has_visible_windows {
        // no hay ventanas: hay que crear o mostrar una
        if let Some(w) = app.get_webview_window("main") {
            let _ = w.show();
            let _ = w.set_focus();
        } else {
            crear_ventana_principal(app);
        }
    }
}
