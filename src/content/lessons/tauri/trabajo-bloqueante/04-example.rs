// El estado: una conexión detrás de un cerrojo. Nivel 22.2
pub struct Db(pub Arc<Mutex<rusqlite::Connection>>);

impl Db {
    // el método encapsula el cerrojo Y el salto de hilo
    pub async fn consultar(&self, termino: String) -> Result<Vec<Fila>, DbError> {
        let conn = self.0.clone();
        tauri::async_runtime::spawn_blocking(move || {
            let c = conn.lock().unwrap();       // el cerrojo, dentro del hilo bloqueante
            // … la consulta, síncrona, sin ningún await de por medio
            Ok(vec![])
        })
        .await
        .map_err(|_| DbError::Interno)?
    }
}
