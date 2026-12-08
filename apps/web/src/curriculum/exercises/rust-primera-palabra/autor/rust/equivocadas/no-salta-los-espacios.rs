// concepto: rust-slices
pub fn primera_palabra(texto: &str) -> &str {
    for (i, letra) in texto.char_indices() {
        if letra == ' ' {
            return &texto[..i];
        }
    }
    texto
}
