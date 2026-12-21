@inlinable
public func mal(_ xs: [Int]) -> Int {
    struct Aux { var v: Int }   // error: tipo local en cuerpo inlinable
    return xs.reduce(0, +)
}
