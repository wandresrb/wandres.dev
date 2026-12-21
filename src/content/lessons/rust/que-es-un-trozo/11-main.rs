fn primera_palabra(texto: &String) -> &str {
    for (i, letra) in texto.char_indices() {
        if letra == ' ' {
            return &texto[..i];
        }
    }
    &texto[..]
}
