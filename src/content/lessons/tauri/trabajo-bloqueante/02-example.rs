#[tauri::command]
async fn buscar(db: tauri::State<'_, Db>, termino: String) -> Result<Vec<Fila>, ErrorPayload> {
    let db = db.inner().clone();          // lo que la tarea necesita, por valor
    tauri::async_runtime::spawn_blocking(move || {
        db.consultar(&termino)            // síncrono, y aquí no molesta a nadie
    })
    .await
    .map_err(|_| ErrorPayload::interno())?
}
