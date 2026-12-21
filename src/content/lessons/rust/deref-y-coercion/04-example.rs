use std::ops::Deref;

struct MiCaja<T>(T);

impl<T> MiCaja<T> {
    fn new(x: T) -> MiCaja<T> { MiCaja(x) }
}

impl<T> Deref for MiCaja<T> {
    type Target = T;
    fn deref(&self) -> &T { &self.0 }
}

fn main() {
    let c = MiCaja::new(5);
    assert_eq!(5, *c);   // *c es *(c.deref()), es decir *(&c.0)
}
