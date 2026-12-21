// La versión que no cede autoridad.
#[tauri::command]
async fn info_proyecto(app: tauri::AppHandle, id: String) -> Result<InfoCarpeta, ErrorPayload> {
    // El core decide la ruta a partir de su propio directorio de datos.
    // El frontend nunca ve ni elige una ruta del sistema de ficheros.
    ...
}
