#[tauri::command]
pub async fn cargar_proyecto(app: AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> {
    Ok(logica::cargar(&app.path().app_data_dir()?, id).await?)
    //                                                    ^ el ? convierte
}
