// mal: el comando es asíncrono, pero la consulta bloquea el hilo del ejecutor
#[tauri::command]
async fn buscar(db: State<'_, Db>, texto: String) -> Result<Vec<Fila>, Error> {
    let conn = db.0.lock().await;
    consulta_pesada(&conn, &texto)          // bloquea aquí, dentro del ejecutor asíncrono
}
