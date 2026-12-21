#[tauri::command]
async fn cargar_proyecto(id: ProyectoId) -> Result<Proyecto, ErrorPayload> { … }
