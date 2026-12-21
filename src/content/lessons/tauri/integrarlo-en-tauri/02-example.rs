// 1 · el módulo de secretos: la capa del nivel 37.5, sin saber de Tauri
mod secretos {
    pub fn obtener(cuenta: &str) -> (Option<String>, Fuente) { /* … */ }
    pub fn guardar(cuenta: &str, s: &str) -> Result<(), Error> { /* … */ }
    pub fn borrar(cuenta: &str) -> Result<(), Error> { /* … */ }
    pub fn disponible() -> bool { /* … */ }
}

// 2 · el estado del core: el testigo vivo, leído una vez
struct Sesion {
    testigo: RwLock<Option<Testigo>>,
}

// 3 · los comandos: de dominio, y no devuelven el testigo
#[tauri::command]
async fn iniciar_sesion(
    estado: State<'_, Sesion>,
    email: String,
    clave: String,
) -> Result<Perfil, Error> {
    let t = api::autenticar(&email, &clave).await?;
    // guardar puede fallar (Linux): la sesión sigue siendo válida
    if let Err(e) = secretos::guardar(&email, &t.valor) {
        log::warn!("sesión no persistida: {e}");
    }
    let perfil = t.perfil.clone();
    *estado.testigo.write().await = Some(t);
    Ok(perfil)
}
