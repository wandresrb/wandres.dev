// concepto: memoria-no-uniforme
// error: bloquea-todas

use std::collections::HashMap;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};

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
        (mezcla(k) % self.partes.len() as u64) as usize
    }

    pub fn sumar(&self, k: i64, x: i64) {
        self.tocadas.fetch_add(self.partes.len() as u64, Ordering::Relaxed);
        *self.partes[self.particion(k)].lock().unwrap().entry(k).or_insert(0) += x;
    }

    pub fn leer(&self, k: i64) -> i64 {
        self.tocadas.fetch_add(1, Ordering::Relaxed);
        self.partes[self.particion(k)].lock().unwrap().get(&k).copied().unwrap_or(0)
    }

    pub fn total(&self) -> i64 {
        self.tocadas.fetch_add(self.partes.len() as u64, Ordering::Relaxed);
        self.partes.iter().map(|p| p.lock().unwrap().values().sum::<i64>()).sum()
    }

    pub fn tocadas(&self) -> u64 {
        self.tocadas.load(Ordering::Relaxed)
    }
}
