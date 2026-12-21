use thiserror::Error;

#[derive(Debug, Error)]
pub enum ErrorAlmacen {
    #[error("clave no encontrada: {0}")]
    NoEncontrada(String),

    #[error("cuota superada: {usadas} de {limite} entradas")]
    CuotaSuperada { usadas: usize, limite: usize },

    #[error("fallo de entrada/salida en el disco")]
    Io(#[from] std::io::Error),

    #[error("indice corrupto")]
    Indice(#[source] std::num::ParseIntError),
}
