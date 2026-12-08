// concepto: streaming
// error: guardar-todo-para-contar

pub fn hash(x: u64) -> u64 {
    let h = x.wrapping_add(1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    h ^ (h >> 29)
}

#[derive(Default)]
pub struct Hll {
    reg: [u8; 16],
}

impl Hll {
    pub fn ver(&mut self, x: u64) {
        let h = hash(x);
        let j = (h >> 60) as usize;
        let resto = h << 4;
        let rango = if resto == 0 { 61 } else { resto.leading_zeros() as u8 + 1 };
        self.reg[j] = self.reg[j].max(rango);
    }

    pub fn registros(&self) -> [u8; 16] {
        self.reg
    }

    pub fn estimar(&self) -> u64 {
        let m = self.reg.len() as f64;
        let media: f64 = self.reg.iter().map(|&r| 2f64.powi(r as i32)).sum::<f64>() / m; let suma = m * m * 0.673 / (media * m);
        (0.673 * m * m / suma).round() as u64
    }
}
