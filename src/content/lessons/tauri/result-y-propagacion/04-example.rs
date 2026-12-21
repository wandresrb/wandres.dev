// Sin el operador: cada fallo, tratado a mano.
#[tauri::command]
async fn cargar_proyecto(app: AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> {
    let base = match app.path().app_data_dir() {
        Ok(b) => b,
        Err(e) => return Err(ErrorPayload::from(e)),
    };
    let p = match logica::cargar(&base, id).await {
        Ok(p) => p,
        Err(e) => return Err(ErrorPayload::from(e)),
    };
    Ok(p)
}

// Con el operador: lo mismo, en tres líneas.
#[tauri::command]
async fn cargar_proyecto(app: AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> {
    let base = app.path().app_data_dir()?;
    Ok(logica::cargar(&base, id).await?)
}
