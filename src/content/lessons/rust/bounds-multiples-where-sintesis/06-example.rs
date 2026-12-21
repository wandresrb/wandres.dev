fn procesa<T, U, R>(t: T, u: U, r: R)
where
    T: Clone + Debug,
    U: Display + Default,
    R: Iterator<Item = T>,
{
    // ...
}
