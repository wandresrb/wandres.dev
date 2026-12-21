tauri::async_runtime::spawn({
    let app = app.clone();
    async move {
        let estado = app.state::<Sincronizacion>();
        estado.marcar_en_curso();

        match sincronizar(&app).await {
            Ok(resumen) => {
                estado.marcar_ok(resumen.cambios);
                let _ = app.emit(eventos::SYNC_OK, &resumen);
            }
            Err(e) => {
                log::error!("la sincronización falló: {e:?}");   // 1 · registro
                estado.marcar_error(&e);                          // 2 · estado
                if e.requiere_accion_del_usuario() {              // 3 · usuario
                    let _ = app.emit(eventos::SYNC_ERROR, ErrorPayload::from(e));
                }
            }
        }
    }
});
