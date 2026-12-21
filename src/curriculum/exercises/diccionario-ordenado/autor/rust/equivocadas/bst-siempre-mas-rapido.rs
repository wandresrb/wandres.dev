// concepto: array-ordenado-como-diccionario
// error: bst-siempre-mas-rapido

#[derive(Default)]
pub struct Diccionario {
    claves: Vec<i64>,
    comparaciones: u64,
}

impl Diccionario {
    pub fn posicion(&mut self, x: i64) -> usize {
        let (mut lo, mut hi) = (0, self.claves.len());
        while lo < hi {
            let mid = lo + (hi - lo) / 2;
            self.comparaciones += 1;
            if self.claves[mid] < x {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        lo
    }

    pub fn contiene(&mut self, x: i64) -> bool {
        let p = self.posicion(x);
        self.claves.get(p) == Some(&x)
    }

    pub fn insertar(&mut self, x: i64) -> bool {
        let p = self.posicion(x);
        if self.claves.get(p) == Some(&x) {
            return false;
        }
        self.claves.insert(p, x);
        true
    }

    pub fn borrar(&mut self, x: i64) -> bool {
        let p = self.posicion(x);
        if self.claves.get(p) != Some(&x) {
            return false;
        }
        self.claves.remove(p);
        true
    }

    pub fn rango(&mut self, a: i64, b: i64) -> usize {
        self.claves.iter().filter(|c| **c >= a && **c <= b).count()
    }

    pub fn comparaciones(&self) -> u64 {
        self.comparaciones
    }
}
