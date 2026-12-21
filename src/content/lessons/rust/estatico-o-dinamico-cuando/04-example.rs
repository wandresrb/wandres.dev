// Estatico: monomorfizado por tipo. Un solo tipo concreto por llamada,
// llamadas inlinables, pero una copia de codigo por cada T instanciado.
fn total_estatico<T: Forma>(v: &[T]) -> f64 {
    v.iter().map(|f| f.area()).sum()
}

// Dinamico: una sola copia de codigo. Admite un slice heterogeneo,
// pero cada f.area() es una llamada indirecta que no se inlina.
fn total_dinamico(v: &[Box<dyn Forma>]) -> f64 {
    v.iter().map(|f| f.area()).sum()
}
