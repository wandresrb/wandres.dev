.setup(|app| {
    // aquí `app` es &App, y da un manejador clonable
    let handle = app.handle().clone();
    tauri::async_runtime::spawn(async move {
        comprobar_actualizaciones(&handle).await;
    });
    Ok(())
})
