// Esquema de las firmas reales (simplificado):
impl<P> Pin<P> where P: Deref, P::Target: Unpin {
    pub fn new(pointer: P) -> Pin<P> { /* seguro: el destino es Unpin */ }
}
impl<'a, T: ?Sized> Pin<&'a mut T> {
    pub fn get_mut(self) -> &'a mut T where T: Unpin { /* seguro: mover no daña */ }
}
