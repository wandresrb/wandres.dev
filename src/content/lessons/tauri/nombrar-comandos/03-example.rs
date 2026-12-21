// DESPUÉS: el frontend pide una operación; el core decide el qué y el dónde.
#[tauri::command]
async fn cargar_proyecto(app: tauri::AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> {
    let base = app.path().app_data_dir()?;         // el core elige el directorio
    let ruta = base.join("proyectos").join(id.como_nombre_de_fichero());
    // el identificador es un tipo propio, así que no puede ser "../../etc/passwd"
    Ok(Proyecto::leer(&ruta).await?)
}
