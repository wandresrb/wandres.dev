//! Una tabla de contadores particionada.

use std::collections::HashMap;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};

/// Reparte claves seguidas (SplitMix64).
pub fn mezcla(x: i64) -> u64 {
    let x = (x as u64).wrapping_add(0x9E3779B97F4A7C15);
    let x = (x ^ (x >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
    let x = (x ^ (x >> 27)).wrapping_mul(0x94D049BB133111EB);
    x ^ (x >> 31)
}

pub struct Tabla {
    partes: Vec<Mutex<HashMap<i64, i64>>>,
    tocadas: AtomicU64,
}

impl Default for Tabla {
    fn default() -> Self {
        Self::nueva(1)
    }
}

impl Tabla {
    pub fn nueva(n: usize) -> Self {
        Self { partes: (0..n).map(|_| Mutex::new(HashMap::new())).collect(), tocadas: AtomicU64::new(0) }
    }

    pub fn particion(&self, k: i64) -> usize {
        // Escribe aquí: mezcla(k) módulo el número de particiones
        todo!("escribe esta función")
    }

    pub fn sumar(&self, k: i64, x: i64) {
        // Escribe aquí: toca solo su partición
        todo!("escribe esta función")
    }

    pub fn leer(&self, k: i64) -> i64 {
        // Escribe aquí: toca solo su partición
        todo!("escribe esta función")
    }

    pub fn total(&self) -> i64 {
        // Escribe aquí: recorre todas
        todo!("escribe esta función")
    }

    pub fn tocadas(&self) -> u64 {
        self.tocadas.load(Ordering::Relaxed)
    }
}
