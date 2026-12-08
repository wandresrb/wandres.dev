// concepto: rust-proyecto-buscar-en-lineas
pub fn veces(texto: &str, palabra: &str) -> usize {
    let mut cuenta = 0;
    for trozo in texto.split_whitespace() {
        if trozo == palabra {
            cuenta += 1;
        }
    }
    cuenta
}

pub fn lineas_con(texto: &str, palabra: &str) -> usize {
    let mut cuenta = 0;
    for linea in texto.lines() {
        if veces(linea, palabra) > 0 {
            cuenta += 1;
        }
    }
    cuenta
}

pub fn primera_linea(texto: &str, palabra: &str) -> usize {
    let mut numero = 0;
    let mut encontrada = 0;
    for linea in texto.lines() {
        numero += 1;
        if veces(linea, palabra) > 0 {
            encontrada = numero;
        }
    }
    encontrada
}
