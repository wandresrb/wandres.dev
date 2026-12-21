func aplicar<T, E: Error>(_ f: () throws(E) -> T) throws(E) -> T {
    try f()
}
