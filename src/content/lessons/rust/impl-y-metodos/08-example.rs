impl Rectangulo {
    fn area(self: &Rectangulo) -> f64 {   // equivalente a &self
        self.ancho * self.alto
    }
}
