pub trait Drop {
    fn drop(&mut self);   // toma prestado, no consume
}
