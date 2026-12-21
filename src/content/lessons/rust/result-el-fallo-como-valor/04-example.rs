use std::fmt;

#[derive(Debug)]
enum ErrorConfig {
    NoEncontrada,
    LineaInvalida { numero: usize },
}

impl fmt::Display for ErrorConfig {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ErrorConfig::NoEncontrada => write!(f, "no se encontro la configuracion"),
            ErrorConfig::LineaInvalida { numero } => write!(f, "linea invalida: {numero}"),
        }
    }
}

impl std::error::Error for ErrorConfig {}
