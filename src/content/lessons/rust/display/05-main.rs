use std::fmt;

struct Rectangulo {
    ancho: f64,
    alto: f64,
}

impl fmt::Display for Rectangulo {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} × {}", self.ancho, self.alto)
    }
}
