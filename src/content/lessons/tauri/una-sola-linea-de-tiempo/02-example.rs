#[tauri::command]
async fn guardar_proyecto(id: ProyectoId, datos: Datos) -> Result<(), Error> {
    let op = Uuid::new_v4();                     // o un contador
    log::info!(op = %op, "guardar_proyecto: inicio id={id}");
    let r = repo.guardar(id, datos).await;
    log::info!(op = %op, "guardar_proyecto: fin {:?}", r.is_ok());
    r
}
