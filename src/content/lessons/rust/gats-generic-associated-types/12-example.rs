trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;

    // Metodo por defecto: consume cada elemento antes del siguiente prestamo
    fn para_cada<F>(mut self, mut f: F)
    where
        Self: Sized,
        F: FnMut(Self::Item<'_>),
    {
        while let Some(x) = self.next() {
            f(x);   // x vive solo dentro de esta vuelta; luego se puede represtar self
        }
    }
}
