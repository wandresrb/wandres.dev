trait Coleccion {
    type Elemento;
    type Iter<'a>: Iterator<Item = &'a Self::Elemento>   // iterador que presta
    where
        Self: 'a;
    fn iter(&self) -> Self::Iter<'_>;
}

impl<T> Coleccion for Vec<T> {
    type Elemento = T;
    type Iter<'a> = std::slice::Iter<'a, T> where Self: 'a;
    fn iter(&self) -> Self::Iter<'_> { self.as_slice().iter() }
}
