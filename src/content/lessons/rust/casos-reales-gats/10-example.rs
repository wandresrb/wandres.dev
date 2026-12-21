trait Fabrica {
    fn numeros(&self) -> impl Iterator<Item = u32>;   // no nombras el iterador concreto
}

struct Rango { hasta: u32 }
impl Fabrica for Rango {
    fn numeros(&self) -> impl Iterator<Item = u32> {
        (0..self.hasta)   // devuelve un Range, oculto tras impl Trait
    }
}
