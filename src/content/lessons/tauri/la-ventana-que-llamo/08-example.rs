#[tauri::command]
async fn guardar_ajustes(window: tauri::WebviewWindow, a: Ajustes) -> Result<(), ErrorPayload> {
    // solo la ventana de ajustes puede escribir ajustes
    if window.label() != "settings" {
        return Err(ErrorPayload::prohibido("este comando no es de esta ventana"));
    }
    logica::guardar_ajustes(a).await?;
    Ok(())
}
