#[tauri::command]
async fn marcar_resuelto(id: ProblemaId) -> Result<ProblemaResumen, ErrorPayload> {
    let p = logica::marcar(id).await?;
    Ok(ProblemaResumen::de(p))       // lo que la lista necesita para repintarse
}
