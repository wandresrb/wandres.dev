// y llega a cualquier comando que lo pida
#[tauri::command]
async fn quien_soy(sesion: tauri::State<'_, Sesion>) -> Result<String, ErrorPayload> {
    Ok(sesion.usuario.clone())
}
