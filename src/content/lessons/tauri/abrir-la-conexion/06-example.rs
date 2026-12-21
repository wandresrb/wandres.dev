struct Db(Mutex<Connection>);

// al arrancar
app.manage(Db(Mutex::new(conn)));

// en un comando
#[tauri::command]
async fn listar_proyectos(db: State<'_, Db>) -> Result<Vec<Proyecto>, Error> {
    let conn = db.0.lock().await;
    // … consulta …
}
