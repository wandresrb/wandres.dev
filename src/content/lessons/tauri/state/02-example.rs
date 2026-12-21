// lib.rs — al construir la aplicación
pub struct Sesion {
    pub usuario: String,
}

tauri::Builder::default()
    .manage(Sesion { usuario: "willy".into() })   // se registra por su TIPO
    .invoke_handler(tauri::generate_handler![quien_soy])
