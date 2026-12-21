// La misma funcionalidad, con la superficie acotada por el DISEÑO
#[tauri::command]
async fn cargar_proyecto(app: AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> { … }
