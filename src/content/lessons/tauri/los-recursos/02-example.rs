// Tauri resuelve la ruta correcta en los dos modos y en las tres plataformas
let ruta = app.path().resolve("datos/referencia.db", BaseDirectory::Resource)?;
