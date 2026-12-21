// lib.rs — usa el mismo builder, sin exportar nada
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(bindings::builder().invoke_handler())
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación");
}
