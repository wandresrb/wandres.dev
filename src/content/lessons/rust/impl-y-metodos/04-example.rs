impl Rectangulo {
    fn escalar(&mut self, factor: f64) {
        self.ancho *= factor;
        self.alto *= factor;
    }
}

let mut r = Rectangulo { ancho: 3.0, alto: 4.0 };
r.escalar(2.0);            // requiere que 'r' sea 'mut'
