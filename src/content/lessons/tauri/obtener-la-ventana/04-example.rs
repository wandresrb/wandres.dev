// 1 · la ventana que hizo la llamada. La más precisa cuando hay varias.
#[tauri::command]
async fn cerrar(window: tauri::WebviewWindow) -> Result<(), ErrorPayload> {
    window.close().map_err(...)
}

// 2 · una ventana concreta por su etiqueta, a través del manejador.
#[tauri::command]
async fn enfocar_ajustes(app: tauri::AppHandle) -> Result<(), ErrorPayload> {
    if let Some(w) = app.get_webview_window("settings") { w.set_focus()...; }
    Ok(())
}

// 3 · todas.
#[tauri::command]
async fn cerrar_todas(app: tauri::AppHandle) {
    for (_etiqueta, w) in app.webview_windows() { let _ = w.close(); }
}
