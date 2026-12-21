// El estado es del programa, no de ninguna ventana. Nivel 22.
#[tauri::command]
async fn set_tema(state: tauri::State<'_, Ajustes>, tema: String) -> Result<(), ErrorPayload> {
    state.set_tema(&tema)?;      // se guarda donde debe
    Ok(())
}
