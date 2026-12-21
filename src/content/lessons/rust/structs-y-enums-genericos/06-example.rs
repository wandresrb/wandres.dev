impl<T> Pila<T> {
    fn nueva() -> Self {
        Pila { elementos: Vec::new() }
    }

    fn apila(&mut self, x: T) {
        self.elementos.push(x);
    }

    fn desapila(&mut self) -> Option<T> {
        self.elementos.pop()
    }

    fn cima(&self) -> Option<&T> {
        self.elementos.last()
    }

    fn largo(&self) -> usize {
        self.elementos.len()
    }
}
