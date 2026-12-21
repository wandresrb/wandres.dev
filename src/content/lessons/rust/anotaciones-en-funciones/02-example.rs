fn mas_larga(a: &str, b: &str) -> &str {   // ERROR E0106: missing lifetime specifier
    if a.len() >= b.len() { a } else { b }
}
