impl<T> Drop for Pila<T> {
    fn drop(&mut self) {
        for hueco in &mut self.datos[..self.len] {
            // SAFETY: datos[0..len] estan inicializados (invariante) y se
            // destruyen una sola vez, porque len marca justo esa frontera
            unsafe { hueco.assume_init_drop(); }
        }
    }
}
