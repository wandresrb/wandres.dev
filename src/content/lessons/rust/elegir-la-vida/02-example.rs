fn sin_prefijo(texto: &str, prefijo: &str) -> &str {
    if texto.starts_with(prefijo) {
        &texto[prefijo.len()..]
    } else {
        texto
    }
}
