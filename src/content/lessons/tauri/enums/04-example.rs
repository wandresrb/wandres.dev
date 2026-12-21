#[derive(serde::Serialize)]
#[serde(tag = "tipo", rename_all = "camelCase")]
pub enum Estado {
    Cargando,
    Listo { ficheros: usize },
    Fallo { code: String, message: String },
}
