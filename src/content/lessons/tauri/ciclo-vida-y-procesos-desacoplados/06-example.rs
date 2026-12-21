// Antipatrón: Polling ocupado en background (quema ciclos y drena batería)
// loop { comprobar_servidor(); std::thread::sleep(Duration::from_millis(500)); }

// Patrón correcto: Suspensión cooperativa guiada por eventos
use tauri::async_runtime;
use tokio::time::{sleep, Duration};

pub fn iniciar_vigilante_background(app_handle: tauri::AppHandle) {
    async_runtime::spawn(async move {
        let mut intervalo = tokio::time::interval(Duration::from_secs(60));
        loop {
            intervalo.tick().await; // El hilo duerme en el runtime de Tokio; 0% CPU
            if let Err(err) = sincronizar_datos(&app_handle).await {
                eprintln!("Fallo en sincronización en background: {err}");
            }
        }
    });
}
