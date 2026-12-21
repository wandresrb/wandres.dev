struct Rectangulo {
    ancho: f64,
    alto: f64,
}

impl Rectangulo {
    fn area(&self) -> f64 {
        self.ancho * self.alto
    }
    fn es_cuadrado(&self) -> bool {
        self.ancho == self.alto
    }
}

let r = Rectangulo { ancho: 3.0, alto: 4.0 };
println!("{}", r.area());   // 12.0
