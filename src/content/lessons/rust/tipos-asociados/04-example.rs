pub trait Iterator {
    type Item;                                 // que produce este iterador
    fn next(&mut self) -> Option<Self::Item>;  // el unico metodo obligatorio
}
