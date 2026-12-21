#[derive(Debug)]
enum ErrorCarga {
    Lectura(std::io::Error),
    Formato(std::num::ParseIntError),
}

impl fmt::Display for ErrorCarga {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ErrorCarga::Lectura(_) => write!(f, "fallo al leer el fichero"),
            ErrorCarga::Formato(_) => write!(f, "el contenido no es un numero"),
        }
    }
}

impl Error for ErrorCarga {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            ErrorCarga::Lectura(e) => Some(e),
            ErrorCarga::Formato(e) => Some(e),
        }
    }
}
