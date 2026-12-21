// El antipatron pre-GAT: lifetime en el trait entero
trait PrestaViejo<'a> {
    type Item;
    fn next(&'a mut self) -> Option<Self::Item>;
}
