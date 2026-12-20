//! Selección con pivote al azar.

/// Un generador sencillo. `dame(n)` da una posición entre 0 y n − 1. No lo cambies.
pub struct Azar(u64);

impl Azar {
    pub fn new(semilla: u64) -> Self {
        Self(semilla.wrapping_mul(2).wrapping_add(88_172_645_463_325_253))
    }

    pub fn dame(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) % n as u64) as usize
    }
}

/// Cuenta las comparaciones entre valores. No lo cambies.
#[derive(Default)]
pub struct Cuenta(pub u64);

impl Cuenta {
    pub fn compara(&mut self, x: i64, y: i64) -> std::cmp::Ordering {
        self.0 += 1;
        x.cmp(&y)
    }
}

/// El k-ésimo menor de `a`, contando desde 1. Compara siempre con `cuenta.compara`.
pub fn kesimo(a: &[i64], k: usize, azar: &mut Azar, cuenta: &mut Cuenta) -> i64 {
    // Escribe aquí: pivote al azar y partición en menores, iguales y mayores.
    let _ = (k, azar, cuenta);
    a[0]
}
