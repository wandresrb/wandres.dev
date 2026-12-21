.plugin(tauri_plugin_single_instance::init(|app, args, cwd| {
    // el segundo lanzamiento no arranca: sus argumentos llegan AQUÍ
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
    abrir_lo_que_pidan(app, &args, &cwd);
}))
