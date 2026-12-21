// concepto: invariante-de-estructura
// error: descuento-sin-total

#[derive(Default)]
pub struct Carrito {
    precios: Vec<i64>,
    total: i64,
}

impl Carrito {
    pub fn agregar(&mut self, p: i64) {
        self.precios.push(p);
        self.total += p;
    }

    pub fn quitar(&mut self, i: usize) -> Option<i64> {
        if i >= self.precios.len() {
            return None;
        }
        let p = self.precios.remove(i);
        self.total -= p;
        Some(p)
    }

    pub fn descuento(&mut self, i: usize, nuevo: i64) {
        if let Some(p) = self.precios.get_mut(i) {
            *p = nuevo;
        }
    }

    pub fn total(&self) -> i64 {
        self.total
    }

    pub fn precios(&self) -> &[i64] {
        &self.precios
    }
}
