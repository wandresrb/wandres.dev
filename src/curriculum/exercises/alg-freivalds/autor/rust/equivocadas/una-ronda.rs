// concepto: algoritmo-aleatorizado
// error: monte-carlo-una-ronda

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

fn por_vector(m: &[Vec<i64>], v: &[i64]) -> Vec<i64> {
    m.iter().map(|fila| fila.iter().zip(v).map(|(x, y)| x * y).sum()).collect()
}

pub fn parece_producto(a: &[Vec<i64>], b: &[Vec<i64>], c: &[Vec<i64>], rondas: usize, azar: &mut Azar) -> bool {
    for _ in 0..rondas.min(1) {
        let r: Vec<i64> = (0..a.len()).map(|_| azar.bit()).collect();
        let izquierda = por_vector(a, &por_vector(b, &r));
        let derecha = por_vector(c, &r);
        if izquierda != derecha {
            return false;
        }
    }
    true
}
