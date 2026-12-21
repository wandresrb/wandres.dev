//! Mezcla de k listas ordenadas con un heap de cabezas.

pub struct Mezcla {
    listas: Vec<Vec<i32>>,
}

impl Mezcla {
    pub fn nueva(listas: Vec<Vec<i32>>) -> Self {
        // Mete en el heap solo la cabeza de cada lista no vacía.
        Self { listas }
    }

    /// Saca el menor y mete el siguiente de su lista.
    pub fn paso(&mut self) -> Option<i32> {
        None
    }

    /// Los valores que hay en el heap, de menor a mayor.
    pub fn cabezas(&self) -> Vec<i32> {
        Vec::new()
    }
}
