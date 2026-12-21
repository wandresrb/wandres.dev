// Un comando así, con la mejor configuración de permisos del mundo:
#[tauri::command]
async fn leer_fichero(ruta: String) -> Result<String, ErrorPayload> { … }
