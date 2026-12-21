trait Presta {
    // Sin 'where Self: 'a', el compilador teme un Item que sobreviva a Self:
    type Item<'a> where Self: 'a;
    fn primera(&self) -> Self::Item<'_>;
}
