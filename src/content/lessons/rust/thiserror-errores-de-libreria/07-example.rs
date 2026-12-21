#[derive(Debug, thiserror::Error)]
pub enum ErrorApi {
    #[error("la peticion excede el limite de tamano")]
    DemasiadoGrande,

    #[error(transparent)]
    Red(#[from] std::io::Error),
}
