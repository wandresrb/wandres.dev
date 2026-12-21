.run(|app, evento| match evento {
    // una ventana concreta va a cerrarse
    tauri::RunEvent::WindowEvent {
        label,
        event: tauri::WindowEvent::CloseRequested { api, .. },
        ..
    } => {
        if hay_cambios_sin_guardar(app, &label) {
            api.prevent_close();          // de momento no se cierra
            preguntar_y_decidir(app, &label);   // y se decide en otro sitio
        }
    }

    // la aplicación va a terminar
    tauri::RunEvent::ExitRequested { api, .. } => {
        if algun_trabajo_pendiente(app) {
            api.prevent_exit();
        }
    }
    _ => {}
});
