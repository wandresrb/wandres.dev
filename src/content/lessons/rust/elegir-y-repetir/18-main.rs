fn contar_digitos(texto: &str) -> usize {
    let mut digitos = 0;
    for c in texto.chars() {
        match c {
            '0'..='9' => digitos += 1,
            _ => {}
        }
    }
    digitos
}
