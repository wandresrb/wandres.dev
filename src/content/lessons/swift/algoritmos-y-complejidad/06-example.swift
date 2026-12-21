// agrupar por inicial en una sola pasada, sin copias intermedias
let porInicial = palabras.reduce(into: [Character: [String]]()) { acc, p in
    acc[p.first ?? "?", default: []].append(p)
}
