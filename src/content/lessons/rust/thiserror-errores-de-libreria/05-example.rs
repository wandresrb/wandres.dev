#[derive(Debug, thiserror::Error)]
enum ErrorCarga {
    #[error("fallo al leer el fichero")]
    Lectura(#[from] std::io::Error),
    #[error("el contenido no es un numero")]
    Formato(#[from] std::num::ParseIntError),
}
