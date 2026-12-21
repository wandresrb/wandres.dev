func recorrerConIndice<T>(_ xs: [T], _ f: (T) throws -> Void) rethrows {
    for (i, x) in xs.enumerated() {
        do { try f(x) }
        catch { throw ErrorConContexto(indice: i, causa: error) }
    }
}
