// src-tauri/src/lib.rs
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // paso 2: los plugins y los comandos se registran ANTES de que exista nada
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![saludar])
        // paso 4: aquí la app ya existe y las ventanas declaradas también
        .setup(|app| {
            // abrir la base de datos, arrancar tareas, tocar la ventana
            Ok(())
        })
        // paso 3 y 5: el contexto se incrusta al compilar; run entra en el bucle
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación");
}
