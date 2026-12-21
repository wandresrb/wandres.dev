tauri::Builder::default()
    .plugin(tauri_plugin_single_instance::init(|app, argv, cwd| {
        // esto corre en la instancia que YA estaba
        if let Some(w) = app.get_webview_window("main") {
            let _ = w.unminimize();       // puede estar minimizada
            let _ = w.show();             // o escondida en la bandeja
            let _ = w.set_focus();        // y hay que traerla al frente
        }
        procesar_argumentos(app, &argv, &cwd);
    }))
