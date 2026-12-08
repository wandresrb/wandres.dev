// concepto: rust-slices
pub fn primera_palabra(texto: &str) -> &str {
    let mut inicio = texto.len();
    for (i, letra) in texto.char_indices() {
        if letra != ' ' {
            inicio = i;
            break;
        }
    }
    let resto = &texto[inicio..];
    for (i, letra) in resto.char_indices() {
        if letra == ' ' {
            return &resto[..=i];
        }
    }
    resto
}
