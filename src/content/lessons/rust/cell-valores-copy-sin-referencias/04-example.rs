use std::cell::Cell;

struct Pagina {
    visitas: Cell<u32>,
}

impl Pagina {
    fn ver(&self) {                          // &self, no &mut self
        let previas = self.visitas.get();
        self.visitas.set(previas + 1);       // muta tras una referencia compartida
    }
}

fn main() {
    let p = Pagina { visitas: Cell::new(0) };
    p.ver();
    p.ver();
    p.ver();
    assert_eq!(p.visitas.get(), 3);
}
