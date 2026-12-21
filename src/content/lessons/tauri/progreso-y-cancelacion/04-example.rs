// 1 · un estado con los trabajos en marcha
pub struct Trabajos(pub Mutex<HashMap<TrabajoId, CancellationToken>>);

// 2 · el comando registra su testigo y lo comprueba en el bucle
#[tauri::command]
async fn importar(
    trabajos: tauri::State<'_, Trabajos>,
    id: TrabajoId,
    ruta: PathBuf,
    progreso: Channel<Progreso>,
) -> Result<Resumen, ErrorPayload> {
    let testigo = CancellationToken::new();
    trabajos.0.lock().unwrap().insert(id, testigo.clone());

    let mut hechos = 0usize;
    for item in leer(&ruta).await? {
        if testigo.is_cancelled() {
            // el trabajo a medias: ver la sección siguiente
            return Ok(Resumen::parcial(hechos));
        }
        procesar(item).await?;
        hechos += 1;
        // …y el envío de progreso, con su ritmo
    }
    trabajos.0.lock().unwrap().remove(&id);
    Ok(Resumen::completo(hechos))
}

// 3 · otro comando lo cancela
#[tauri::command]
async fn cancelar(trabajos: tauri::State<'_, Trabajos>, id: TrabajoId) -> Result<(), ErrorPayload> {
    if let Some(t) = trabajos.0.lock().unwrap().get(&id) { t.cancel(); }
    Ok(())
}
