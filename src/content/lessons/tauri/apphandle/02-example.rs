#[tauri::command]
async fn guardar_nota(app: tauri::AppHandle, texto: String) -> Result<(), ErrorPayload> {
    let dir = app.path().app_data_dir()?;      // distinto en cada plataforma
    std::fs::create_dir_all(&dir)?;            // puede no existir la primera vez
    std::fs::write(dir.join("nota.txt"), texto)?;
    Ok(())
}
