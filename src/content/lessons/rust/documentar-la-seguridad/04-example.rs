pub fn get(&self, indice: usize) -> Option<&T> {
    if indice < self.len {
        // SAFETY: acabamos de comprobar que indice < len, de modo que la
        // precondicion de en_bruto queda satisfecha en esta rama
        Some(unsafe { self.en_bruto(indice) })
    } else {
        None
    }
}
