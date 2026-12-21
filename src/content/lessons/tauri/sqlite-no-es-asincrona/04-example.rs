#[tauri::command]
async fn buscar(app: AppHandle, texto: String) -> Result<Vec<Fila>, Error> {
    tauri::async_runtime::spawn_blocking(move || {
        let db = app.state::<Db>();
        let conn = db.0.blocking_lock();     // aquí sí se puede bloquear
        consulta_pesada(&conn, &texto)
    })
    .await?
}
