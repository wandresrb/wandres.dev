pub trait Iterator {
    type Item;                                 // que tipo produce
    fn next(&mut self) -> Option<Self::Item>;  // el siguiente, o None si se acabo
    // ...decenas de metodos con cuerpo por defecto
}
