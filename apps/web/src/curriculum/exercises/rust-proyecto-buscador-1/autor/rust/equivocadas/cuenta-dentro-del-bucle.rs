// concepto: rust-mutabilidad
pub fn veces(texto: &str, palabra: &str) -> usize {
    let mut total = 0;
    for trozo in texto.split_whitespace() {
        let mut cuenta = 0;
        if trozo == palabra {
            cuenta += 1;
        }
        total = cuenta;
    }
    total
}

pub fn lineas_con(texto: &str, palabra: &str) -> usize {
    let mut cuenta = 0;
    for linea in texto.lines() {
        for trozo in linea.split_whitespace() {
            if trozo == palabra {
                cuenta += 1;
                break;
            }
        }
    }
    cuenta
}

pub fn primera_linea(texto: &str, palabra: &str) -> usize {
    let mut numero = 0;
    for linea in texto.lines() {
        numero += 1;
        for trozo in linea.split_whitespace() {
            if trozo == palabra {
                return numero;
            }
        }
    }
    0
}
