struct Fibonacci {
    actual: u64,
    siguiente: u64,
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        let emitido = self.actual;
        self.actual = self.siguiente;
        self.siguiente = emitido + self.siguiente;
        Some(emitido) // nunca se agota: es infinito
    }
}

fn fib() -> Fibonacci {
    Fibonacci { actual: 0, siguiente: 1 }
}
