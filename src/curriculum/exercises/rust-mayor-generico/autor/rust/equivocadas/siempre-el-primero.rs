// concepto: rust-genericos
pub fn mayor<T: PartialOrd>(a: T, b: T) -> T {
    let _ = b;
    a
}
