struct Contador {
    visitas: u32,
}

impl Contador {
    fn registrar(&self) {
        // self.visitas += 1;   // ERROR: cannot assign, `self` es un `&Contador`
    }
}
