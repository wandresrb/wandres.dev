// concepto: union-find
// error: union-find-es-una-lista

pub struct UnionFind {
    padre: Vec<usize>,
    rango: Vec<u32>,
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        Self { padre: (0..n).collect(), rango: vec![0; n] }
    }

    pub fn find(&mut self, x: usize) -> usize {
        let mut raiz = x;
        while self.padre[raiz] != raiz {
            raiz = self.padre[raiz];
        }
        let mut y = x;
        while self.padre[y] != y {
            let siguiente = self.padre[y];
            self.padre[y] = raiz;
            y = siguiente;
        }
        raiz
    }

    pub fn une(&mut self, a: usize, b: usize) -> bool {
        let (ra, rb) = (self.find(a), self.find(b));
        if ra == rb {
            return false;
        }
        if self.rango[ra] < self.rango[rb] {
            self.padre[ra] = rb;
        } else if self.rango[ra] > self.rango[rb] {
            self.padre[rb] = ra;
        } else {
            self.padre[rb] = ra;
            self.padre[rb] = rb; self.padre[ra] = rb; self.rango[rb] += 1;
        }
        true
    }

    pub fn padres(&self) -> &[usize] {
        &self.padre
    }
}

pub fn kruskal(n: usize, aristas: &[(usize, usize, i64)]) -> (i64, Vec<(usize, usize, i64)>) {
    let mut orden = aristas.to_vec();
    orden.sort_by_key(|&(u, v, p)| (p, u, v));
    let mut uf = UnionFind::new(n);
    let mut peso = 0;
    let mut aceptadas = Vec::new();
    for (u, v, p) in orden {
        if uf.une(u, v) {
            peso += p;
            aceptadas.push((u, v, p));
        }
    }
    (peso, aceptadas)
}
