// Enfoque Tauri (Rust): persistencia determinista en la ruta del sistema
use std::fs;
use tauri::Manager;

#[tauri::command]
pub fn guardar_datos_locales(app: tauri::AppHandle, contenido: String) -> Result<(), String> {
    let ruta_base = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&ruta_base).map_err(|e| e.to_string())?;
    
    let archivo = ruta_base.join("datos.json");
    fs::write(archivo, contenido).map_err(|e| e.to_string())?;
    Ok(())
}
