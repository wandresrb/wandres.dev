/// # Seguridad
/// `idx` debe ser estrictamente menor que `self.len()`.
/// Llamarla fuera de rango es comportamiento indefinido.
unsafe fn obtener_sin_comprobar(&self, idx: usize) -> &T {
    // ...
}
