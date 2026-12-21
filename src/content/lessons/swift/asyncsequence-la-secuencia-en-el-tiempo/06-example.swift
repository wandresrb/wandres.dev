// Equivalente conceptual
var it = fichero.lines.makeAsyncIterator()
while let linea = try await it.next() {     // <- punto de suspension en cada vuelta
    print(linea)
}
