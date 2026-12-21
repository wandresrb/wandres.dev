// 2 · esperar primero, tomar después — más simple cuando aplica
#[tauri::command]
async fn refrescar(estado: tauri::State<'_, Cache>) -> Result<(), ErrorPayload> {
    let datos = descargar(URL).await?;      // nada de cerrojos aquí
    estado.0.lock().unwrap().datos = datos; // el cerrojo, solo para escribir
    Ok(())
}
