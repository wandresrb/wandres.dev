// la forma que sale de las cuatro decisiones: el secreto no cruza el puente
#[tauri::command]
async fn iniciar_sesion(app: AppHandle, email: String, clave: String) -> Result<Perfil, Error> {
    let testigo = servicio::autenticar(&email, &clave).await?;
    secretos::guardar(&app, &email, &testigo)?;   // se queda en el core
    Ok(testigo.perfil)                            // sale el perfil, no el testigo
}

#[tauri::command]
async fn sesion_actual(app: AppHandle) -> Result<Option<Perfil>, Error> {
    // "no está" es un camino normal, no un error
    match secretos::leer(&app)? {
        Some(t) => Ok(Some(servicio::perfil(&t).await?)),
        None => Ok(None),
    }
}
