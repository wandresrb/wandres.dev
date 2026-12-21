// El patrón de la ventana única: si existe, enfócala; si no, créala.
fn abrir_ajustes(app: &tauri::AppHandle) -> tauri::Result<()> {
    if let Some(w) = app.get_webview_window("settings") {
        w.set_focus()?;            // ya está abierta: tráela al frente
        w.unminimize()?;           // y desminimízala, que es lo que se olvida
        return Ok(());
    }
    WebviewWindowBuilder::new(app, "settings", WebviewUrl::App("ajustes.html".into()))
        .title("Ajustes")
        .build()?;
    Ok(())
}
