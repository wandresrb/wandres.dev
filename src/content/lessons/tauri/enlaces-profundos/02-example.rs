tauri::Builder::default()
    .plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
        // ya había una instancia: aquí llegan los argumentos de la segunda
        if let Some(enlace) = argv.iter().find(|a| a.starts_with("miapp://")) {
            manejar_enlace(app, enlace);
        }
        // y traer la ventana al frente, que es lo que el usuario espera
        if let Some(w) = app.get_webview_window("main") { let _ = w.set_focus(); }
    }))
