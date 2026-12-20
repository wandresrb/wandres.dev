// concepto: rust-anotar-vidas
pub fn mas_largo<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

pub fn hasta<'a>(texto: &'a str, separador: &str) -> &'a str {
    match texto.find(separador) {
        Some(i) => &texto[..i],
        None => texto,
    }
}
