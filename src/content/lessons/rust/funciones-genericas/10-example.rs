// Devuelve una copia y conserva el original prestado: necesita Clone
fn eco<T: Clone>(x: &T) -> T {
    x.clone()
}
