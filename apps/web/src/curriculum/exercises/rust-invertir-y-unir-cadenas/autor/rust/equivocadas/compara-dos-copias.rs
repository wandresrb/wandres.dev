// concepto: rust-copy-y-clone
pub fn invertir(palabra: String) -> String {
    let mut invertida = String::new();
    for c in palabra.chars().rev() {
        invertida.push(c);
    }
    invertida
}

pub fn unir(mut frase: String, palabra: String) -> String {
    if frase.is_empty() {
        return palabra;
    }
    if !palabra.is_empty() {
        frase.push(' ');
        for c in palabra.chars() {
            frase.push(c);
        }
    }
    frase
}

pub fn espejo(frase: String) -> String {
    let mut salida = String::new();
    let mut palabra = String::new();
    for c in frase.chars() {
        if c == ' ' {
            salida = unir(salida, invertir(palabra));
            palabra = String::new();
        } else {
            palabra.push(c);
        }
    }
    unir(salida, invertir(palabra))
}

pub fn al_reves(frase: String) -> String {
    let mut salida = String::new();
    let mut palabra = String::new();
    for c in frase.chars() {
        if c == ' ' {
            salida = unir(palabra, salida);
            palabra = String::new();
        } else {
            palabra.push(c);
        }
    }
    unir(palabra, salida)
}

pub fn es_palindromo(palabra: String) -> bool {
    let invertida = invertir(palabra);
    let copia = invertida.clone();
    copia == invertida
}
