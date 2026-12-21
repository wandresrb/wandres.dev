// concepto: algoritmo-aleatorizado
// error: pivote-fijo-sin-adversario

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

#[derive(Default)]
pub struct Cuenta(pub u64);

impl Cuenta {
    pub fn compara(&mut self, x: i64, y: i64) -> std::cmp::Ordering {
        self.0 += 1;
        x.cmp(&y)
    }
}

use std::cmp::Ordering;

pub fn kesimo(a: &[i64], k: usize, azar: &mut Azar, cuenta: &mut Cuenta) -> i64 {
    let mut valores = a.to_vec();
    let mut k = k;
    loop {
        let p = valores[azar.dame(valores.len())];
        let (mut menores, mut iguales, mut mayores) = (vec![], 0, vec![]);
        for &v in &valores {
            match cuenta.compara(v, p) {
                Ordering::Less => menores.push(v),
                Ordering::Equal => if iguales == 0 { iguales = 1 } else { mayores.push(v) },
                Ordering::Greater => mayores.push(v),
            }
        }
        if k <= menores.len() {
            valores = menores;
        } else if k <= menores.len() + iguales {
            return p;
        } else {
            k -= menores.len() + iguales;
            valores = mayores;
        }
    }
}
