#[tauri::command]
async fn cargar_proyecto(id: ProyectoId) -> Result<Proyecto, String> {
    logica::cargar(id).await.map_err(|e| e.to_string())
}
