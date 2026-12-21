use serde::Serialize;

#[derive(Serialize)]
pub struct Resumen {
    pub ficheros: usize,
    pub bytes: u64,
}

#[tauri::command]
pub async fn resumir_carpeta(ruta: String) -> Result<Resumen, ErrorPayload> {
    // … tu lógica, sin nada de Tauri dentro
    Ok(Resumen { ficheros: 128, bytes: 4_200_000 })
}
