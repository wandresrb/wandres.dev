// El comando: la frontera. Traduce, valida y delega.
#[tauri::command]
pub async fn resumir_carpeta(ruta: String) -> Result<Resumen, ErrorPayload> {
    let p = validar_ruta(&ruta)?;
    Ok(catalogo::resumir(&p).await?)
}
