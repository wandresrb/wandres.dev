pub trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
    // ...decenas de metodos mas, todos con implementacion por defecto
}
