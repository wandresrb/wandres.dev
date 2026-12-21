// concepto: rust-match-y-bucles
pub fn palabras(texto: &str) -> usize {
    let mut cuenta = 0;
    let mut dentro = false;
    for c in texto.chars() {
        if c.is_alphabetic() {
            if !dentro {
                cuenta += 1;
            }
            dentro = true;
        } else {
            dentro = false;
        }
    }
    cuenta
}

pub fn mas_larga(texto: &str) -> usize {
    let mut mayor = 0;
    let mut actual = 0;
    for c in texto.chars() {
        if c.is_alphabetic() {
            actual += 1;
            if actual > mayor {
                mayor = actual;
            }
        } else {
            actual = 0;
        }
    }
    mayor
}

pub fn oraciones(texto: &str) -> usize {
    let mut cuenta = 0;
    for c in texto.chars() {
        match c {
            '.' | '!' | '?' => cuenta += 1,
            _ => {}
        }
    }
    cuenta
}
