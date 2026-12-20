// concepto: rust-genericos
pub fn mayor<T: PartialOrd>(a: T, b: T) -> T {
    if a < b { a } else { b }
}
