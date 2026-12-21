// La única forma correcta de encontrar un recurso.
let ruta = app
    .path()
    .resolve("plantillas/base.html", tauri::path::BaseDirectory::Resource)?;
let contenido = std::fs::read_to_string(ruta)?;
