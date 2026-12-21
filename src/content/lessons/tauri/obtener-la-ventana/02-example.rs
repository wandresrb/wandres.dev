.setup(|app| {
    // La ventana declarada en la configuración ya existe aquí. Nivel 4.2.
    let win = app.get_webview_window("main")
        .expect("la ventana 'main' está declarada en tauri.conf.json");

    win.set_title("Catálogo — sin proyecto")?;
    Ok(())
})
