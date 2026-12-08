// concepto: csr
// error: csr-offset-mal

#[derive(Default)]
pub struct Csr {
    inicio: Vec<usize>,
    destinos: Vec<usize>,
}

impl Csr {
    pub fn construir(v: usize, aristas: &[(usize, usize)]) -> Self {
        let mut inicio = vec![0; v + 1];
        for (a, _) in aristas {
            inicio[*a] += 1;
        }
        for i in 0..v {
            inicio[i + 1] += inicio[i];
        }
        let mut libre = inicio.clone();
        let mut destinos = vec![0; aristas.len()];
        for (a, b) in aristas {
            destinos[libre[*a]] = *b;
            libre[*a] += 1;
        }
        Self { inicio, destinos }
    }

    pub fn vecinos(&self, u: usize) -> &[usize] {
        &self.destinos[self.inicio[u]..self.inicio[u + 1]]
    }

    pub fn grado(&self, u: usize) -> usize {
        self.inicio[u + 1] - self.inicio[u]
    }

    pub fn hay_arista(&self, u: usize, v: usize) -> bool {
        self.vecinos(u).contains(&v)
    }

    pub fn entran(&self, v: usize) -> Vec<usize> {
        (0..self.inicio.len() - 1).filter(|u| self.vecinos(*u).contains(&v)).collect()
    }

    pub fn inicio(&self) -> &[usize] {
        &self.inicio
    }

    pub fn destinos(&self) -> &[usize] {
        &self.destinos
    }
}
