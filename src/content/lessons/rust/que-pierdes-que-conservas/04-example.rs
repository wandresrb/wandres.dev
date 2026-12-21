/// Una pila de capacidad fija: puro core, sin asignar en el heap.
struct PilaFija<T, const N: usize> {
    datos: [Option<T>; N],
    cima: usize,
}

impl<T: Copy, const N: usize> PilaFija<T, N> {
    fn nueva() -> Self {
        Self { datos: [None; N], cima: 0 }
    }

    fn push(&mut self, x: T) -> Result<(), T> {
        if self.cima == N {
            return Err(x);          // llena: devolvemos el valor sin perderlo
        }
        self.datos[self.cima] = Some(x);
        self.cima += 1;
        Ok(())
    }
}
