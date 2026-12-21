impl Area for Rectangulo {
    fn area(&self) -> f64 {
        self.ancho * self.alto
    }
}

impl Area for Circulo {
    fn area(&self) -> f64 {
        PI * self.radio * self.radio
    }
}
