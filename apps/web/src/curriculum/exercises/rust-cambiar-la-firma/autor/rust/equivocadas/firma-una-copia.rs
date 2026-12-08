// concepto: rust-prestamos
pub fn contar_vocales(texto: &String) -> usize {
    let mut n = 0;
    for letra in texto.chars() {
        if "aeiouáéíóú".contains(letra) {
            n += 1;
        }
    }
    n
}

pub fn firmar(carta: &mut String, nombre: &str) {
    let mut copia = carta.clone();
    copia.push_str("\n— ");
    copia.push_str(nombre);
}
