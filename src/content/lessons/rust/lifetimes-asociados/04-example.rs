trait Presta {
    type Item<'a> where Self: 'a;              // el lifetime vive aqui, no en el trait
    fn next(&mut self) -> Option<Self::Item<'_>>;
}
