trait Area {
    fn area(&self) -> f64;

    fn informe(&self) -> String {
        format!("área: {:.2}", self.area())
    }
}

impl Area for Rectangulo {
    fn area(&self) -> f64 {
        self.ancho * self.alto
    }
}

fn main() {
    let r = Rectangulo {
        estilo: Estilo { color: String::from("rojo") },
        ancho: 3.0,
        alto: 4.0,
    };
    println!("{} ({})", r.informe(), r.estilo.color);
}
