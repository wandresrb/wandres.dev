var grupos: [String: [Int]] = [:]

grupos["a", default: []].append(1)   // en el sitio, via _modify del subindice
grupos["a"]?.append(2)               // tambien en el sitio en Swift moderno

if var arr = grupos["a"] {           // esto no: extrae, duplica y reinserta
    arr.append(3)
    grupos["a"] = arr
}
