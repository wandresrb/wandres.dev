#[tauri::command]
async fn guardar_proyecto(
    app: tauri::AppHandle,            // inyectado
    window: tauri::WebviewWindow,     // inyectado
    estado: tauri::State<'_, Sesion>, // inyectado
    id: ProyectoId,                   // del frontend
    contenido: String,                // del frontend
) -> Result<(), ErrorPayload> { … }
