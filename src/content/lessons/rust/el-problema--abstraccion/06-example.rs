enum Figura {
    Rect(Rectangulo),
    Circ(Circulo),
}

fn informe(f: &Figura) -> String {
    let area = match f {
        Figura::Rect(r) => r.area(),
        Figura::Circ(c) => c.area(),
    };
    format!("área: {:.2}", area)
}
