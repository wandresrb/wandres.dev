let dir = app.path().app_data_dir()?;
std::fs::create_dir_all(&dir)?;              // nivel 39.2: puede no existir
let ruta = dir.join("datos.db");
