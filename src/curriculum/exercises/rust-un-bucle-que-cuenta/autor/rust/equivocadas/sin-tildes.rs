// concepto: rust-match-y-bucles
pub fn vocales(texto: &str) -> usize {
    let mut cuenta = 0;
    for c in texto.chars() {
        match c {
            'a' | 'e' | 'i' | 'o' | 'u' => cuenta += 1,
            _ => {}
        }
    }
    cuenta
}
