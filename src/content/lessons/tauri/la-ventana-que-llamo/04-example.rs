#[tauri::command]
async fn indexar(window: tauri::WebviewWindow) -> Result<(), ErrorPayload> {
    let w = window.clone();
    tauri::async_runtime::spawn(async move {
        for (hechos, total) in indexar_todo().await {
            // solo a quien lo pidió, no a todas las ventanas
            let _ = w.emit("indexado-progreso", (hechos, total));
        }
    });
    Ok(())
}
