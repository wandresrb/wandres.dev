struct Circulo {
    radio: f64,
}

impl Circulo {
    fn unitario() -> Circulo {     // función asociada (sin self)
        Circulo { radio: 1.0 }
    }
    fn area(&self) -> f64 {        // método (con self)
        std::f64::consts::PI * self.radio * self.radio
    }
}

let c = Circulo::unitario();       // se llama sobre el TIPO
println!("{}", c.area());          // se llama sobre la INSTANCIA
