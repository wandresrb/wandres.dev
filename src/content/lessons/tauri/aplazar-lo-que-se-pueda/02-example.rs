fn main() {
    tauri::Builder::default()
        .plugin(single_instance::init(...))          // grupo 1: tiene que ir aquí
        .setup(|app| {
            let estado = Estado::vacio();             // grupo 1: sin tocar disco
            app.manage(estado);

            // la ventana se crea con lo mínimo, y aparece
            let w = crear_ventana(app)?;

            // grupo 2: en segundo plano, en cuanto la ventana existe
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                inicializar(&handle).await;            // base, migraciones, sesión
                let _ = handle.emit("listo", ());
            });
            Ok(())
        })
        .run(...)
}
