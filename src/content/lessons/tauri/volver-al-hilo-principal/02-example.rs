// desde cualquier hilo
app.run_on_main_thread(move || {
    // aquí ya estamos en el hilo principal: se puede tocar la ventana
    if let Some(w) = app_clon.get_webview_window("main") {
        let _ = w.set_title("Indexado terminado");
    }
})?;
