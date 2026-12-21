use std::error::Error;
use std::fmt;

#[derive(Debug)]
struct ErrorConfig {
    ruta: String,
    causa: std::io::Error,
}

impl fmt::Display for ErrorConfig {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // Solo su propio nivel: la causa la aporta source, no este mensaje.
        write!(f, "no se pudo leer la configuracion en '{}'", self.ruta)
    }
}

impl Error for ErrorConfig {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        Some(&self.causa) // expone el io::Error subyacente
    }
}
