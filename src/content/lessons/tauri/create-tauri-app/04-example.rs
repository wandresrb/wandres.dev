// Un comando: una función normal con un atributo. Lo único que la distingue
// de cualquier otra función de Rust es que el frontend puede pedirla.
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hola, {name}! Has sido saludado desde Rust!")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // Registrar. Un comando sin registrar no existe para el frontend.
        .invoke_handler(tauri::generate_handler![greet])
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación");
}
