#[tauri::command]
async fn cerrar_sesion(estado: State<'_, Sesion>) -> Result<(), Error> {
    // avisar al servicio, y no dejar que su fallo impida el borrado local
    if let Some(t) = estado.testigo.read().await.as_ref() {
        let _ = api::revocar(t).await;
    }
    secretos::borrar(&estado.cuenta().await)?;   // esto sí tiene que pasar
    *estado.testigo.write().await = None;
    Ok(())
}
