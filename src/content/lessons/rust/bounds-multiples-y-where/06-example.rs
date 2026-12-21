fn combinar<T: Display + Clone, U: Display + Clone + Default>(a: T, b: U) -> String {
    format!("{a} y {b}")
}
