// Falta el '_
#[tauri::command]
async fn quien_soy(sesion: tauri::State<Sesion>) -> Result<String, ErrorPayload> { … }
