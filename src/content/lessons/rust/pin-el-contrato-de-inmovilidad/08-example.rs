impl<P> Pin<P> {
    // Construir un pin:
    //   Pin::new(ptr)            -> seguro, pero SOLO si el destino es Unpin
    //   Pin::new_unchecked(ptr)  -> unsafe: prometes tu no mover el destino
}

impl<'a, T> Pin<&'a mut T> {
    // Permitido siempre, sea o no Unpin:
    //   as_ref(&self)   -> Pin<&T>      reduce a una compartida pinchada
    //   as_mut(&mut)    -> Pin<&mut T>  reborrow pinchado, encadenable
    //   get_ref(self)   -> &T           lectura pura, jamas mueve
    // Permitido solo si T: Unpin:
    //   get_mut(self)   -> &mut T       recupera el mut, seguro porque mover no daña
    // Escotillas unsafe (proyectar a un campo, etc.):
    //   get_unchecked_mut(self)       -> &mut T
    //   map_unchecked_mut(self, f)    -> Pin<&mut Campo>
}
