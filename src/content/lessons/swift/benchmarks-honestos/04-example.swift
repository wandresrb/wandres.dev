@inline(never)
public func sumidero<T>(_ x: T) {
    withExtendedLifetime(x) { }
}
