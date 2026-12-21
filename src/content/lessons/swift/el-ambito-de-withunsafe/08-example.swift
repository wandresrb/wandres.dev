let suma = withUnsafeTemporaryAllocation(of: Int.self, capacity: 64) { bufer -> Int in
    bufer.initialize(repeating: 1)
    defer { bufer.deinitialize() }
    return bufer.reduce(0, +)
}
print(suma)   // 64
