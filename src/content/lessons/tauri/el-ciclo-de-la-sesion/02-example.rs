// un solo refresco en vuelo: los demás esperan al mismo resultado
struct Sesion {
    testigo: RwLock<Option<Testigo>>,
    refrescando: Mutex<()>,          // serializa el refresco
}

async fn asegurar_testigo(s: &Sesion) -> Result<String, Error> {
    if let Some(t) = s.vigente().await { return Ok(t); }
    let _guardia = s.refrescando.lock().await;
    // volver a comprobar: otro pudo refrescar mientras esperábamos el cerrojo
    if let Some(t) = s.vigente().await { return Ok(t); }
    s.refrescar().await
}
