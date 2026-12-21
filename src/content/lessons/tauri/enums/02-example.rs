#[derive(serde::Serialize)]
pub enum Estado {
    Cargando,
    Listo { ficheros: usize },
    Fallo { code: String, message: String },
}
