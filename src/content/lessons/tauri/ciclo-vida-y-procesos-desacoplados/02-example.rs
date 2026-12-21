// Intercepción explícita del ciclo de vida en Tauri v2
use tauri::{Manager, WindowEvent};

pub fn configurar_ciclo_vida(builder: tauri::Builder<tauri::Wry>) -> tauri::Builder<tauri::Wry> {
    builder.on_window_event(|window, event| {
        if let WindowEvent::CloseRequested { api, .. } = event {
            // Cancela la terminación por defecto del proceso
            api.prevent_close();
            // Oculta la ventana gráfica manteniendo el proceso activo en segundo plano
            let _ = window.hide();
        }
    })
}
