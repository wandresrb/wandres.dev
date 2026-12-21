fn mas_larga(a: &str, b: &str) -> &str {   // ERROR E0106
    if a.len() >= b.len() { a } else { b }
}
// La cura es tuya: unifica las dos entradas bajo una region comun.
fn mas_larga_ok<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
