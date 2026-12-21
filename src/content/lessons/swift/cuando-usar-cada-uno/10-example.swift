func maximo(_ a: some Comparable, _ b: some Comparable) -> Bool { true }  // ojo
func maximoBien<T: Comparable>(_ a: T, _ b: T) -> T { a > b ? a : b }     // asi si
