// EVITAR: obliga a quien llama a tener o clonar un String y un Vec.
fn contar_malo(texto: String, items: Vec<i32>) -> usize { /* ... */ 0 }

// IDIOMATICO: presta. El llamador no clona nada; funciona con cualquier fuente.
fn contar(texto: &str, items: &[i32]) -> usize {
    items.iter().filter(|&&x| x > 0).count() + texto.len()
}
