use std::f64::consts::PI;

struct Rectangulo {
    ancho: f64,
    alto: f64,
}

struct Circulo {
    radio: f64,
}

impl Rectangulo {
    fn area(&self) -> f64 {
        self.ancho * self.alto
    }
}

impl Circulo {
    fn area(&self) -> f64 {
        PI * self.radio * self.radio
    }
}
