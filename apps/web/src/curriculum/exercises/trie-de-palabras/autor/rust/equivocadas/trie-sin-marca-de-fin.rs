// concepto: trie
// error: trie-sin-marca-de-fin

#[derive(Default, Clone)]
struct Nodo {
    hijos: [Option<usize>; 26],
    fin: bool,
    cuantas: usize,
}

pub struct Trie {
    nodos: Vec<Nodo>,
}

impl Default for Trie {
    fn default() -> Self {
        Self { nodos: vec![Nodo::default()] }
    }
}

impl Trie {
    fn bajar(&self, p: &str) -> Option<usize> {
        let mut n = 0;
        for b in p.bytes() {
            n = self.nodos[n].hijos[(b - b'a') as usize]?;
        }
        Some(n)
    }

    pub fn contiene(&self, p: &str) -> bool {
        self.bajar(p).is_some()
    }

    pub fn con_prefijo(&self, p: &str) -> usize {
        self.bajar(p).map_or(0, |n| self.nodos[n].cuantas)
    }

    pub fn insertar(&mut self, p: &str) -> bool {
        if self.contiene(p) {
            return false;
        }
        let mut n = 0;
        self.nodos[0].cuantas += 1;
        for b in p.bytes() {
            let c = (b - b'a') as usize;
            let h = match self.nodos[n].hijos[c] {
                Some(h) => h,
                None => {
                    self.nodos.push(Nodo::default());
                    let h = self.nodos.len() - 1;
                    self.nodos[n].hijos[c] = Some(h);
                    h
                }
            };
            n = h;
            self.nodos[n].cuantas += 1;
        }
        self.nodos[n].fin = true;
        true
    }

    pub fn nodos(&self) -> usize {
        self.nodos.len()
    }
}
