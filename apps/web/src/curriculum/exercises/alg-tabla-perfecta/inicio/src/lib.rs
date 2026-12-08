//! Tabla perfecta de dos niveles.

pub const P: u64 = 2_147_483_647;

/// Generador reproducible. No lo cambies.
pub struct Sorteos {
    s: u64,
}

impl Sorteos {
    pub fn new() -> Self {
        Self { s: 12345 }
    }

    fn siguiente(&mut self) -> u64 {
        self.s = self.s * 48271 % P;
        self.s
    }

    /// El siguiente par (a, b), con a entre 1 y P − 1 y b entre 0 y P − 1.
    pub fn par(&mut self) -> (u64, u64) {
        let a = self.siguiente() % (P - 1) + 1;
        let b = self.siguiente() % P;
        (a, b)
    }
}

/// ((a × x + b) mod P) mod m. No la cambies.
pub fn h(a: u64, b: u64, x: u64, m: u64) -> usize {
    (((a as u128 * x as u128 + b as u128) % P as u128) % m as u128) as usize
}

pub struct Tabla {
    // Escribe aquí los campos que necesites.
}

impl Tabla {
    pub fn construir(claves: &[u64]) -> Tabla {
        // Escribe aquí los dos niveles.
        let _ = (claves, Sorteos::new());
        Tabla {}
    }

    pub fn esta(&self, x: u64) -> bool {
        let _ = x;
        false
    }

    pub fn espacio(&self) -> u64 {
        0
    }

    pub fn intentos(&self) -> u64 {
        0
    }
}
