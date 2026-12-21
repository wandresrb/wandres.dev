// === CAPA LIBRERIA: error tipado con thiserror ===
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ErrorRepo {
    #[error("registro {0} no encontrado")]
    NoEncontrado(u64),
    #[error(transparent)]
    Io(#[from] std::io::Error),
}

pub fn leer_registro(id: u64) -> Result<String, ErrorRepo> {
    let ruta = format!("db/{id}.rec");
    let datos = std::fs::read_to_string(&ruta)?; // io::Error -> ErrorRepo por #[from]
    if datos.trim().is_empty() {
        return Err(ErrorRepo::NoEncontrado(id));
    }
    Ok(datos)
}
