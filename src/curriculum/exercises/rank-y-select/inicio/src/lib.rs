//! Rank y select sobre un array de bits.

use std::cell::Cell;

#[derive(Default)]
pub struct Bits {
    palabras: Vec<u64>,
    resumen: Vec<usize>,
    n: usize,
    pub lecturas: Cell<u64>,
}

impl Bits {
    pub fn construir(posiciones: &[usize], n: usize) -> Self {
        // Escribe aquí: pon los bits y calcula el resumen
        todo!("escribe esta función")
    }

    pub fn rank(&self, i: usize) -> usize {
        // Escribe aquí: resumen más count_ones de la palabra enmascarada
        todo!("escribe esta función")
    }

    pub fn select(&self, j: usize) -> Option<usize> {
        // Escribe aquí: la menor i con rank(i + 1) > j
        todo!("escribe esta función")
    }
}
