// A · el frontend dice qué ventana es
#[tauri::command]
async fn cerrar_esta(app: tauri::AppHandle, etiqueta: String) -> Result<(), ErrorPayload> {
    if let Some(w) = app.get_webview_window(&etiqueta) { w.close()?; }
    Ok(())
}

// B · el framework dice qué ventana es
#[tauri::command]
async fn cerrar_esta(window: tauri::WebviewWindow) -> Result<(), ErrorPayload> {
    Ok(window.close()?)
}
