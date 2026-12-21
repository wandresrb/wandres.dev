fn leer(tipo: &str, medida: f64) -> Box<dyn Area> {
    match tipo {
        "cuadrado" => Box::new(Rectangulo { ancho: medida, alto: medida }),
        _ => Box::new(Circulo { radio: medida }),
    }
}

fn main() {
    let f = leer("cuadrado", 2.0);
    let g = leer("circulo", 2.0);
    println!("{:.2}", f.area());
    println!("{:.2}", g.area());
}
