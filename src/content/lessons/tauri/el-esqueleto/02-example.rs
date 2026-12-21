use tauri::{plugin::{Builder, TauriPlugin}, Manager, Runtime};

pub struct MiEstado {
    // lo que el plugin necesita recordar
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("miplugin")
        .invoke_handler(tauri::generate_handler![comandos::hacer_algo])
        .setup(|app, _api| {
            app.manage(MiEstado::nuevo()?);      // el estado del plugin
            Ok(())
        })
        .on_event(|_app, evento| {
            // ganchos del ciclo de vida. Fase IV
        })
        .build()
}
