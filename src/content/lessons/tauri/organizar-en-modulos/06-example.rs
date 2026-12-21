// lib.rs
mod ajustes;
mod catalogo;
mod error;
mod proyectos;

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            // proyectos
            proyectos::comandos::cargar_proyecto,
            proyectos::comandos::guardar_proyecto,
            proyectos::comandos::listar_proyectos,
            // catálogo
            catalogo::comandos::buscar,
            catalogo::comandos::sincronizar,
            // ajustes
            ajustes::comandos::leer_ajustes,
            ajustes::comandos::escribir_ajustes,
        ])
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación");
}
