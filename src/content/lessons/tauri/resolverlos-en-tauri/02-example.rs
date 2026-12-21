use tauri::Manager;

let rutas = app.path();
let datos   = rutas.app_data_dir()?;     // lo que el usuario creó
let config  = rutas.app_config_dir()?;   // lo que eligió
let cache   = rutas.app_cache_dir()?;    // lo reconstruible
let logs    = rutas.app_log_dir()?;      // los registros
let temp    = std::env::temp_dir();      // los temporales

// y siempre, antes de escribir: el directorio puede no existir todavía
std::fs::create_dir_all(&datos)?;
