// Estatico: un parametro generico acotado por el trait.
fn anunciar_estatico<T: Resumir>(item: &T) {
    println!("Novedad: {}", item.resumen());
}

// Dinamico: un trait object detras de una referencia.
fn anunciar_dinamico(item: &dyn Resumir) {
    println!("Novedad: {}", item.resumen());
}
