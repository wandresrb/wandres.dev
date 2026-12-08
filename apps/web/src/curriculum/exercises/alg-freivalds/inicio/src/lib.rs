//! El algoritmo de Freivalds: comprueba A × B = C sin calcular el producto.

/// Un generador sencillo. `bit()` da 0 o 1.
pub struct Azar(u64);

impl Azar {
    pub fn new(semilla: u64) -> Self {
        Self(semilla.wrapping_mul(2).wrapping_add(88_172_645_463_325_253))
    }

    pub fn bit(&mut self) -> i64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 33) & 1) as i64
    }
}

/// ¿Parece C el producto de A y B? Un `false` siempre es cierto.
pub fn parece_producto(a: &[Vec<i64>], b: &[Vec<i64>], c: &[Vec<i64>], rondas: usize, azar: &mut Azar) -> bool {
    // Escribe aquí: en cada ronda, un vector al azar y dos cuentas.
    let _ = (a, b, c, rondas, azar);
    true
}
