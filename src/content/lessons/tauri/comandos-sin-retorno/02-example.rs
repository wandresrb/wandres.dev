#[tauri::command]
async fn marcar_resuelto(id: ProblemaId) -> Result<(), ErrorPayload> {
    logica::marcar(id).await?;
    Ok(())
}
