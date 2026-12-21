struct Ventanas<'v, T> { datos: &'v [T], i: usize, ancho: usize }

impl<'v, T> LendingIterator for Ventanas<'v, T> {
    type Item<'a> = &'a [T] where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>> {
        if self.i + self.ancho <= self.datos.len() {
            let v = &self.datos[self.i..self.i + self.ancho];
            self.i += 1;
            Some(v)                             // presta una ventana; vive hasta el proximo next
        } else {
            None
        }
    }
}
