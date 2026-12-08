// concepto: dfs
// error: pila-y-cola-dan-lo-mismo

pub struct Dirigido {
    vecinos: Vec<Vec<usize>>,
}

#[derive(Default)]
pub struct Recorrido {
    pub pre: Vec<usize>,
    pub post: Vec<usize>,
    pub ciclo: bool,
}

#[derive(Clone, Copy, PartialEq)]
enum Estado {
    SinVisitar,
    Abierto,
    Cerrado,
}

impl Dirigido {
    pub fn nuevo(n: usize) -> Self {
        Self { vecinos: vec![Vec::new(); n] }
    }

    pub fn arista(&mut self, a: usize, b: usize) {
        self.vecinos[a].push(b);
    }

    fn visitar(&self, u: usize, estado: &mut [Estado], r: &mut Recorrido) {
        estado[u] = Estado::Abierto;
        r.pre.push(u);
        let mut vs = self.vecinos[u].clone();
        vs.sort(); vs.reverse();
        for v in vs {
            if estado[v] == Estado::Abierto {
                r.ciclo = true;
            }
            if estado[v] == Estado::SinVisitar {
                self.visitar(v, estado, r);
            }
        }
        estado[u] = Estado::Cerrado;
        r.post.push(u);
    }

    pub fn recorrer(&self) -> Recorrido {
        let n = self.vecinos.len();
        let mut estado = vec![Estado::SinVisitar; n];
        let mut r = Recorrido::default();
        for u in 0..n {
            if estado[u] == Estado::SinVisitar {
                self.visitar(u, &mut estado, &mut r);
            }
        }
        r
    }
}
