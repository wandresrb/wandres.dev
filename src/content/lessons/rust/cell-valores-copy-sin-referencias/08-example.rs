use std::cell::Cell;

struct Circulo {
    radio: f64,
    area_cache: Cell<Option<f64>>,
}

impl Circulo {
    fn area(&self) -> f64 {                       // &self, y aun asi cachea
        if let Some(a) = self.area_cache.get() {
            return a;                             // ya calculada antes
        }
        let a = std::f64::consts::PI * self.radio * self.radio;
        self.area_cache.set(Some(a));            // memoiza tras un &
        a
    }
}
