@inlinable
public func maximo<T: Comparable>(_ xs: [T]) -> T? {
    var mejor: T? = nil
    for x in xs where mejor == nil || x > mejor! { mejor = x }
    return mejor
}

// Pedir por adelantado una version concreta, util cuando conoces
// de antemano los tipos que dominaran en los consumidores.
@_specialize(where T == Int)
public func ordenar<T: Comparable>(_ xs: inout [T]) { xs.sort() }
