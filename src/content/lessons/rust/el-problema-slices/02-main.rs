fn fin_primera_palabra(texto: &String) -> usize {
    for (i, letra) in texto.char_indices() {
        if letra == ' ' {
            return i;
        }
    }
    texto.len()
}
