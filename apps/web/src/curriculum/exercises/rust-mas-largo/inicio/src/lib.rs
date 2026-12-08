pub fn mas_largo(x: &str, y: &str) -> &str {
    if x.len() >= y.len() { x } else { y }
}

pub fn hasta(texto: &str, separador: &str) -> &str {
    match texto.find(separador) {
        Some(i) => &texto[..i],
        None => texto,
    }
}
