tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![
        resumir_carpeta,
        cargar_proyecto,
        guardar_proyecto,
    ])
    .run(tauri::generate_context!())
