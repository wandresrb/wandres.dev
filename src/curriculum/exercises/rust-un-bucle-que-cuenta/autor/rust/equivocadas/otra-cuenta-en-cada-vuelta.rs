// concepto: rust-mutabilidad
pub fn vocales(texto: &str) -> usize {
    let cuenta = 0;
    for c in texto.chars() {
        match c {
            'a' | 'e' | 'i' | 'o' | 'u' | 'á' | 'é' | 'í' | 'ó' | 'ú' | 'ü' => {
                let cuenta = cuenta + 1;
            }
            _ => {}
        }
    }
    cuenta
}
