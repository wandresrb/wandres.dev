#[tauri::command]
async fn cerrar_y_avisar(window: tauri::WebviewWindow) -> Result<(), ErrorPayload> {
    // La etiqueta la sabe el framework, no el frontend
    let quien = window.label().to_string();
    println!("cerrando {quien}");
    Ok(window.close()?)
}
