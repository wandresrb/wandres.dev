//! HyperLogLog con 16 registros.

/// El hash de 64 bits. No lo cambies.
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
        // Escribe aquí: elige el registro y guarda el mayor rango.
        let _ = hash(x);
    }

    pub fn registros(&self) -> [u8; 16] {
        self.reg
    }

    pub fn estimar(&self) -> u64 {
        // Escribe aquí la fórmula.
        0
    }
}
