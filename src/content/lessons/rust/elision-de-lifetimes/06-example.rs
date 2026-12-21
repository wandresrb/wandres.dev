struct Pila { items: Vec<i32> }

impl Pila {
    // La regla 3 también gobierna &mut: la salida sale de `self`.
    fn cima_mut(&mut self) -> &mut i32 {
        self.items.last_mut().unwrap()   // -> &'s mut i32 por la regla del self
    }
}
