// concepto: rust-anotar-vidas
pub fn mas_largo<'a>(x: &'a str, y: &str) -> &'a str {
    let _ = y;
    x
}

pub fn hasta<'a>(texto: &'a str, separador: &str) -> &'a str {
    match texto.find(separador) {
        Some(i) => &texto[..i],
        None => texto,
    }
}
