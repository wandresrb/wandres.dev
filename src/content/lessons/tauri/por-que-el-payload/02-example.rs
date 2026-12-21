#[derive(thiserror::Error, Debug, serde::Serialize, specta::Type)]
pub enum ProyectoError {
    #[error("el proyecto {0} no existe")]
    NoExiste(ProyectoId),

    #[error("error de entrada/salida")]
    Io(#[from] std::io::Error),   // ← aquí empieza el problema
}
