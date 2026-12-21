// 1 · soltar antes de esperar
#[tauri::command]
async fn refrescar(estado: tauri::State<'_, Cache>) -> Result<(), ErrorPayload> {
    let url = {
        let c = estado.0.lock().unwrap();
        c.url.clone()                       // copiar lo que hace falta…
    };                                      // …y soltar aquí, cerrando el bloque
    let datos = descargar(&url).await?;     // esperar SIN el cerrojo
    estado.0.lock().unwrap().datos = datos; // y volver a tomarlo un instante
    Ok(())
}
