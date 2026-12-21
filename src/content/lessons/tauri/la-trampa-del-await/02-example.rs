#[tauri::command]
async fn refrescar(estado: tauri::State<'_, Cache>) -> Result<(), ErrorPayload> {
    let mut c = estado.0.lock().unwrap();   // se toma el cerrojo
    c.datos = descargar().await?;           // …y aquí se espera, con él tomado
    Ok(())
}
