fn combinar<T, U>(a: T, b: U) -> String
where
    T: Display + Clone,
    U: Display + Clone + Default,
{
    format!("{a} y {b}")
}
