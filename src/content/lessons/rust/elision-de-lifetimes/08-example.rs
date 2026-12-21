fn mas_larga(a: &str, b: &str) -> &str {   // ERROR E0106
    if a.len() >= b.len() { a } else { b }
}
