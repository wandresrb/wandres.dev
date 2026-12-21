.setup(|app| {
    if let Some(win) = app.get_webview_window("main") {
        // El plugin ya restauró. Ahora se comprueba que tiene sentido.
        asegurar_visible(&win)?;
    }
    Ok(())
})
