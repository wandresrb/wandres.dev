.setup(|app| {
    // lo imprescindible, síncrono y rápido
    let db = Db::abrir(&app.path().app_data_dir()?)?;
    app.manage(db);

    // lo demás, en una tarea, con su orden dentro
    let handle = app.handle().clone();
    tauri::async_runtime::spawn(async move {
        migrar_si_hace_falta(&handle).await;      // primero
        precalentar_cache(&handle).await;         // después
        comprobar_actualizaciones(&handle).await; // y al final, lo menos urgente
        let _ = handle.emit(eventos::LISTO, ());
    });

    Ok(())
})
