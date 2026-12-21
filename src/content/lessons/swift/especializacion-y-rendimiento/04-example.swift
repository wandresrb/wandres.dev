@inlinable
public func sumar<T: Numeric>(_ xs: [T]) -> T {
    var acc = T.zero
    for x in xs { acc += x }
    return acc
}
