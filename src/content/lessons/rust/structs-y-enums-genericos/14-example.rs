struct Par<A, B> {
    izquierda: A,
    derecha: B,
}

impl<A, B> Par<A, B> {
    fn nuevo(izquierda: A, derecha: B) -> Self {
        Par { izquierda, derecha }
    }

    fn intercambia(self) -> Par<B, A> {
        Par { izquierda: self.derecha, derecha: self.izquierda }
    }
}
