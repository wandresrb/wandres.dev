// concepto: hashing-universal
// error: tabla-perfecta-de-nivel-lineal

pub const P: u64 = 2_147_483_647;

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

    pub fn par(&mut self) -> (u64, u64) {
        let a = self.siguiente() % (P - 1) + 1;
        let b = self.siguiente() % P;
        (a, b)
    }
}

pub fn h(a: u64, b: u64, x: u64, m: u64) -> usize {
    (((a as u128 * x as u128 + b as u128) % P as u128) % m as u128) as usize
}

struct Cubeta {
    a: u64,
    b: u64,
    celdas: Vec<Option<u64>>,
}

pub struct Tabla {
    a: u64,
    b: u64,
    cubetas: Vec<Option<Cubeta>>,
    espacio: u64,
    intentos: u64,
}

impl Tabla {
    pub fn construir(claves: &[u64]) -> Tabla {
        let n = claves.len();
        let mut t = Tabla { a: 0, b: 0, cubetas: Vec::new(), espacio: 0, intentos: 0 };
        if n == 0 {
            return t;
        }
        let mut sorteos = Sorteos::new();
        let mut reparto: Vec<Vec<u64>>;
        loop {
            (t.a, t.b) = sorteos.par();
            t.intentos += 1;
            reparto = vec![Vec::new(); n];
            for &x in claves {
                reparto[h(t.a, t.b, x, n as u64)].push(x);
            }
            t.espacio = reparto.iter().map(|c| (c.len() * c.len()) as u64).sum();
            if t.espacio <= 2 * n as u64 {
                break;
            }
        }
        for cubeta in &reparto {
            if cubeta.is_empty() {
                t.cubetas.push(None);
                continue;
            }
            let m = cubeta.len() * cubeta.len();
            loop {
                let (a, b) = sorteos.par();
                t.intentos += 1;
                let mut celdas = vec![None; m];
                let mut limpia = true;
                for &x in cubeta {
                    let j = h(a, b, x, m as u64);
                    if celdas[j].is_some() {
                        limpia = false;
                    }
                    celdas[j] = Some(x);
                }
                if limpia {
                    t.cubetas.push(Some(Cubeta { a, b, celdas }));
                    break;
                }
            }
        }
        t
    }

    pub fn esta(&self, x: u64) -> bool {
        if self.cubetas.is_empty() {
            return false;
        }
        match &self.cubetas[h(self.a, self.b, x, self.cubetas.len() as u64)] {
            Some(c) => c.celdas[h(c.a, c.b, x, c.celdas.len() as u64)] == Some(x),
            None => false,
        }
    }

    pub fn espacio(&self) -> u64 {
        self.espacio
    }

    pub fn intentos(&self) -> u64 {
        self.intentos
    }
}
