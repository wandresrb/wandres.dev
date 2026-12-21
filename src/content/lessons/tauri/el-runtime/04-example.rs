// desde un contexto síncrono cualquiera
tauri::async_runtime::spawn(async move { sincronizar().await; });
