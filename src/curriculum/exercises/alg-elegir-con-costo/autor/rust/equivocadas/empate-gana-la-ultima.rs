// concepto: restricciones-reales
// error: elegir-por-o-sin-operacion

pub struct Opcion {
    pub nombre: String,
    pub inicial: i64,
    pub fijo: i64,
    pub por_millon: i64,
}

pub fn total(o: &Opcion, meses: i64, volumen: i64) -> i64 {
    o.inicial + meses * (o.fijo + o.por_millon * volumen)
}

pub fn mejor<'a>(opciones: &'a [Opcion], meses: i64, volumen: i64) -> &'a str {
    let mut elegida = &opciones[0];
    for o in opciones {
        if total(o, meses, volumen) <= total(elegida, meses, volumen) {
            elegida = o;
        }
    }
    &elegida.nombre
}

fn primer_entero(d: i64, p: i64) -> Option<i64> {
    if d <= 0 {
        Some(0)
    } else if p >= 0 {
        None
    } else {
        Some((d as u64).div_ceil((-p) as u64) as i64)
    }
}

pub fn cruce(a: &Opcion, b: &Opcion, meses: i64) -> Option<i64> {
    let d = b.inicial - a.inicial + meses * (b.fijo - a.fijo);
    let p = meses * (b.por_millon - a.por_millon);
    primer_entero(d, p)
}

pub fn mes(a: &Opcion, b: &Opcion, volumen: i64) -> Option<i64> {
    let d = b.inicial - a.inicial;
    let p = (b.fijo + b.por_millon * volumen) - (a.fijo + a.por_millon * volumen);
    primer_entero(d, p)
}
