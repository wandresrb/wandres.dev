//! Decidir con un modelo de costo.

pub struct Opcion {
    pub nombre: String,
    pub inicial: i64,
    pub fijo: i64,
    pub por_millon: i64,
}

pub fn total(o: &Opcion, meses: i64, volumen: i64) -> i64 {
    // Escribe aquí la fórmula completa.
    let _ = (meses, volumen);
    o.inicial
}

pub fn mejor<'a>(opciones: &'a [Opcion], meses: i64, volumen: i64) -> &'a str {
    // Escribe aquí.
    let _ = (meses, volumen);
    &opciones[0].nombre
}

pub fn cruce(a: &Opcion, b: &Opcion, meses: i64) -> Option<i64> {
    // Escribe aquí.
    let _ = (a, b, meses);
    None
}

pub fn mes(a: &Opcion, b: &Opcion, volumen: i64) -> Option<i64> {
    // Escribe aquí.
    let _ = (a, b, volumen);
    None
}
