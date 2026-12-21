// ANTES: el frontend decide qué se lee.
#[tauri::command]
async fn leer_fichero(ruta: String) -> Result<String, ErrorPayload> {
    Ok(std::fs::read_to_string(&ruta)?)
}
