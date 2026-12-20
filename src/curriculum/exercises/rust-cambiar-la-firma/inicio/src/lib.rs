pub fn contar_vocales(texto: String) -> usize {
    let mut n = 0;
    for letra in texto.chars() {
        if "aeiouáéíóú".contains(letra) {
            n += 1;
        }
    }
    n
}

pub fn firmar(mut carta: String, nombre: &str) -> String {
    carta.push_str("\n— ");
    carta.push_str(nombre);
    carta
}
