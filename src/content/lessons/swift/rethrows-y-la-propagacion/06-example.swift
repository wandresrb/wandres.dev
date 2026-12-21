func recorrer<T>(_ xs: [T], _ f: (T) throws -> Void) rethrows {
    for x in xs {
        // throw ErrorPropio.vacio   ← error de compilación: no procede del parámetro
        try f(x)
    }
}
