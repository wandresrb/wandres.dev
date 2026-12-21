#[tauri::command]
async fn empezar_indexado(app: tauri::AppHandle) -> Result<(), ErrorPayload> {
    let app = app.clone();                       // clonar: es barato. Nivel 16.3
    tauri::async_runtime::spawn(async move {
        // el estado se pide desde dentro, con el manejador
        let cache = app.state::<CachePortadas>();
        for (hechos, total) in indexar().await {
            let _ = app.emit(eventos::INDEXADO_PROGRESO, (hechos, total));
        }
    });
    Ok(())                                        // el comando vuelve enseguida
}
