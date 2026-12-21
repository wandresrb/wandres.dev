tauri::Builder::default()
    .setup(|app| { … Ok(()) })
    .build(tauri::generate_context!())        // build en vez de run
    .expect("error al construir la aplicación")
    .run(|app, evento| match evento {         // y aquí el manejador
        tauri::RunEvent::Ready => { … }
        tauri::RunEvent::WindowEvent { label, event, .. } => { … }
        tauri::RunEvent::ExitRequested { api, .. } => { … }
        tauri::RunEvent::Exit => { … }
        _ => {}
    });
