struct Envoltura<T> {
    valor: T,
}

impl<T> Envoltura<T> {
    // U es del método, no del struct: se decide en cada llamada
    fn combinar<U>(self, otro: U) -> (T, U) {
        (self.valor, otro)
    }
}
