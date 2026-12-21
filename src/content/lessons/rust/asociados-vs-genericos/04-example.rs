pub trait Iterator {
    type Item;                                  // uno por implementador
    fn next(&mut self) -> Option<Self::Item>;
}
