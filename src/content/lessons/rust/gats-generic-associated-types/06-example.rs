trait LendingIterator {
    type Item<'a> where Self: 'a;              // una familia indexada por 'a
    fn next(&mut self) -> Option<Self::Item<'_>>;  // el '_ es el 'a de esta llamada
}
