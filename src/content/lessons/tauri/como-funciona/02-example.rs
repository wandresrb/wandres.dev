#[derive(Debug, Clone, serde::Serialize, serde::Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct ProyectoResumen {
    pub id: ProyectoId,
    pub nombre: String,
    pub numero_ficheros: usize,
}
