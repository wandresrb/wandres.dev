// Lifetime y tipo genérico juntos: los lifetimes van primero.
struct Ventana<'a, T> {
    slice: &'a [T],   // una vista prestada sobre elementos de tipo T
}

impl<'a, T> Ventana<'a, T> {
    fn primero(&self) -> Option<&'a T> {
        self.slice.first()
    }
}
