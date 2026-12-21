pub trait Add<Rhs = Self> {
    type Output;                          // el tipo del resultado
    fn add(self, rhs: Rhs) -> Self::Output;
}

pub trait Deref {
    type Target: ?Sized;                  // a que apunta la desreferencia
    fn deref(&self) -> &Self::Target;
}

pub trait IntoIterator {
    type Item;
    type IntoIter: Iterator<Item = Self::Item>;  // un asociado acota a otro
    fn into_iter(self) -> Self::IntoIter;
}
