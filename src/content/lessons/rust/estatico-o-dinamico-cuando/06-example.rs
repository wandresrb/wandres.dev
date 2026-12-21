enum Forma {
    Circulo { radio: f64 },
    Rect { ancho: f64, alto: f64 },
}

impl Forma {
    fn area(&self) -> f64 {
        match self {
            Forma::Circulo { radio } => std::f64::consts::PI * radio * radio,
            Forma::Rect { ancho, alto } => ancho * alto,
        }
    }
}

// Un Vec de Forma es heterogeneo (mezcla variantes) SIN box, sin vtable
// y con match exhaustivo comprobado por el compilador.
