use tauri::ipc::Channel;

#[tauri::command]
async fn importar(ruta: PathBuf, progreso: Channel<Progreso>) -> Result<(), ErrorPayload> {
    let total = contar(&ruta).await?;
    for (i, item) in leer(&ruta).await?.enumerate() {
        procesar(item).await?;
        progreso.send(Progreso::Avance { hechos: i + 1, total })?;
    }
    progreso.send(Progreso::Fin { total })?;
    Ok(())
}
