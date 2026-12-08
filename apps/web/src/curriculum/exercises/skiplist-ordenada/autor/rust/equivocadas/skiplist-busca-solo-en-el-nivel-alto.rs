// concepto: skiplist
// error: skiplist-busca-solo-en-el-nivel-alto

const NIVELES: usize = 16;

struct Nodo {
    clave: i64,
    siguiente: Vec<Option<usize>>,
}

pub struct Skiplist {
    nodos: Vec<Nodo>,
    pasos: u64,
}

impl Default for Skiplist {
    fn default() -> Self {
        let cabecera = Nodo { clave: i64::MIN, siguiente: vec![None; NIVELES] };
        Self { nodos: vec![cabecera], pasos: 0 }
    }
}

impl Skiplist {
    pub fn contiene(&mut self, k: i64) -> bool {
        let mut n = 0;
        for nivel in (1..NIVELES).rev() {
            while let Some(s) = self.nodos[n].siguiente[nivel] {
                if self.nodos[s].clave > k {
                    break;
                }
                n = s;
                self.pasos += 1;
            }
        }
        n != 0 && self.nodos[n].clave == k
    }

    pub fn insertar(&mut self, k: i64, altura: usize) -> bool {
        let mut previos = [0; NIVELES];
        let mut n = 0;
        for nivel in (0..NIVELES).rev() {
            while let Some(s) = self.nodos[n].siguiente[nivel] {
                if self.nodos[s].clave >= k {
                    break;
                }
                n = s;
            }
            previos[nivel] = n;
        }
        if let Some(s) = self.nodos[n].siguiente[0] {
            if self.nodos[s].clave == k {
                return false;
            }
        }
        let nuevo = self.nodos.len();
        let mut siguiente = vec![None; altura + 1];
        for (nivel, hueco) in siguiente.iter_mut().enumerate() {
            *hueco = self.nodos[previos[nivel]].siguiente[nivel];
            self.nodos[previos[nivel]].siguiente[nivel] = Some(nuevo);
        }
        self.nodos.push(Nodo { clave: k, siguiente });
        true
    }

    pub fn pasos(&self) -> u64 {
        self.pasos
    }

    pub fn orden(&self) -> Vec<i64> {
        let mut out = Vec::new();
        let mut a = self.nodos[0].siguiente[0];
        while let Some(n) = a {
            out.push(self.nodos[n].clave);
            a = self.nodos[n].siguiente[0];
        }
        out
    }
}
