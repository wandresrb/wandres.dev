// concepto: vuelta-atras
// error: poda-al-final

struct Tablero {
    n: usize,
    columnas: Vec<bool>,
    suben: Vec<bool>,
    bajan: Vec<bool>,
    soluciones: u64,
    colocaciones: u64,
}

impl Tablero {
    fn marcar(&mut self, fila: usize, col: usize, valor: bool) {
        self.columnas[col] = valor;
        self.suben[fila + col] = valor;
        self.bajan[fila + self.n - col] = valor;
    }

    fn libre(&self, fila: usize, col: usize) -> bool {
        !self.columnas[col] && !self.suben[fila + col] && !self.bajan[fila + self.n - col]
    }

    fn explorar(&mut self, fila: usize) {
        if fila == self.n {
            self.soluciones += 1;
            return;
        }
        for col in 0..self.n {
            let ok = self.libre(fila, col); { let _ = ok;
                self.colocaciones += 1;
                if !ok { let n = self.n; self.colocaciones += (1..n - fila).map(|k| (n as u64).pow(k as u32)).sum::<u64>(); continue; } self.marcar(fila, col, true);
                self.explorar(fila + 1);
                self.marcar(fila, col, false);
            }
        }
    }
}

pub fn reinas(n: usize) -> (u64, u64) {
    let mut t = Tablero {
        n,
        columnas: vec![false; n],
        suben: vec![false; 2 * n + 1],
        bajan: vec![false; 2 * n + 1],
        soluciones: 0,
        colocaciones: 0,
    };
    t.explorar(0);
    (t.soluciones, t.colocaciones)
}

fn f(a: &[u32], objetivo: u32, pos: usize, suma: u32, c: &mut (u64, u64)) {
    c.1 += 1;
    if suma == objetivo {
        c.0 += 1;
    }
    for i in pos..a.len() {
        if suma + a[i] <= objetivo {
            f(a, objetivo, i + 1, suma + a[i], c);
        }
    }
}

pub fn subconjuntos(a: &[u32], objetivo: u32) -> (u64, u64) {
    let mut c = (0, 0);
    f(a, objetivo, 0, 0, &mut c);
    c
}
