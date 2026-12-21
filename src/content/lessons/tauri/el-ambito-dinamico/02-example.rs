use tauri_plugin_fs::FsExt;

#[tauri::command]
async fn abrir_proyecto(app: tauri::AppHandle) -> Result<Proyecto, ErrorPayload> {
    // 1 · el DIÁLOGO DEL SISTEMA devuelve la ruta. No el frontend.
    let ruta = app.dialog().file().blocking_pick_file()
        .ok_or_else(|| ErrorPayload::cancelado())?;

    // 2 · ahora esa ruta concreta entra en el ámbito
    app.fs_scope().allow_file(&ruta)?;

    // 3 · y ya se puede leer
    Ok(Proyecto::leer(&ruta).await?)
}
