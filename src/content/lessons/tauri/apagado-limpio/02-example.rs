tauri::RunEvent::ExitRequested { api, .. } => {
    if YA_APAGANDO.swap(true, Ordering::SeqCst) { return; }  // solo una vez
    api.prevent_exit();

    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        // 2 · avisar al frontend y darle un momento
        let _ = app.emit(eventos::VA_A_CERRAR, ());
        tokio::time::sleep(Duration::from_millis(300)).await;

        // 3 y 4 · cancelar y esperar, con límite
        let manejadores = app.state::<Trabajos>().cancelar_todos();
        let _ = tokio::time::timeout(
            Duration::from_secs(5),
            futures::future::join_all(manejadores),
        ).await;

        // 5 y 6 · escribir y cerrar
        if let Err(e) = guardar_pendiente(&app).await { log::error!("{e:?}"); }
        cerrar_recursos(&app);

        // 7 · ahora sí
        app.exit(0);
    });
}
