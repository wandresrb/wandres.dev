pub trait From<T> {         // T es un parametro: eje de multiples impls
    fn from(value: T) -> Self;
}

// Un mismo destino, muchas implementaciones sobre el eje T:
impl From<&str> for String { /* ... */ }
impl From<char> for String { /* ... */ }
impl From<Box<str>> for String { /* ... */ }
