@inline(__always) func clamp(_ x: Int, _ a: Int, _ b: Int) -> Int { min(max(x, a), b) }
@inline(never)    func sumidero<T>(_ x: T) { withExtendedLifetime(x) { } }
