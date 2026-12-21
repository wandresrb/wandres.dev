// Una sola entrada prestada: sin ambigüedad, sin anotación.
fn primera_palabra(s: &str) -> &str {
    match s.find(' ') {
        Some(i) => &s[..i],
        None => s,
    }
} // el compilador ata la salida a la única entrada por elisión
