use tauri_specta::{collect_commands, Builder};

pub fn run() {
    let bindings = Builder::<tauri::Wry>::new()
        .commands(collect_commands![
            proyectos::comandos::cargar_proyecto,
            proyectos::comandos::guardar_proyecto,
        ]);

    // Solo en desarrollo: escribe el fichero al arrancar.
    #[cfg(debug_assertions)]
    bindings
        .export(specta_typescript::Typescript::default(), "../src/lib/bindings.ts")
        .expect("no se pudo exportar el binding");

    tauri::Builder::default()
        .invoke_handler(bindings.invoke_handler())   // sustituye a generate_handler
        .run(tauri::generate_context!())
        .expect("error al arrancar la aplicación");
}
