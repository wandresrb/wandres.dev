// Rust: la verdad
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProyectoResumen {
    pub id: u32,
    pub nombre: String,
    pub numero_ficheros: usize,
}

#[tauri::command]
pub async fn cargar_proyecto(id: u32) -> Result<ProyectoResumen, ErrorPayload> { … }
