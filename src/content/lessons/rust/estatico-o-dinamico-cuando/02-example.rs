// Generico: monomorfizado, inlinable. Ideal en un bucle caliente
// donde en cada sitio de llamada se conoce el tipo concreto.
fn procesar<T: Forma>(formas: &[T]) -> f64 {
    formas.iter().map(|f| f.area()).sum()
}
