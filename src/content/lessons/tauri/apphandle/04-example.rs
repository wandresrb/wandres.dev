#[tauri::command]
async fn empezar_indexado(app: tauri::AppHandle) -> Result<(), ErrorPayload> {
    let app = app.clone();                      // barato: es un manejador, no la app
    tauri::async_runtime::spawn(async move {
        for (hechos, total) in indexar_todo().await {
            // la tarea sigue viva mucho después de que el comando haya vuelto,
            // y sigue pudiendo hablar con la aplicación
            let _ = app.emit("indexado-progreso", (hechos, total));
        }
    });
    Ok(())                                       // el comando vuelve enseguida
}
