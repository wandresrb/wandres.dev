func maximo<T: Comparable>(_ a: T, _ b: T) -> T {
    a > b ? a : b          // legal: Comparable garantiza el operador
}
