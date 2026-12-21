impl<T> Vec<T> {
    // Segura: comprueba la capacidad y mantiene la invariante por si misma
    pub fn push(&mut self, valor: T) { /* ... unsafe por dentro ... */ }

    /// # Safety
    ///
    /// Los elementos en `0..nuevo_largo` deben estar inicializados y
    /// `nuevo_largo <= capacity()`. El compilador no lo comprueba: lo juras tu.
    pub unsafe fn set_len(&mut self, nuevo_largo: usize) { /* ... */ }
}
