fn crear(clase: &str) -> Box<dyn Forma> {
    match clase {
        "circulo" => Box::new(Circulo { radio: 1.0 }),
        _ => Box::new(Rect { ancho: 1.0, alto: 1.0 }),
    }
}
