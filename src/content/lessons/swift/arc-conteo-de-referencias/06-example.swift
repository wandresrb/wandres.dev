// Deja que ARC vea la unicidad: base del copy-on-write
struct Buffer {
    private var almacen: Almacen

    mutating func escribir(_ x: Int) {
        if !isKnownUniquelyReferenced(&almacen) {
            almacen = almacen.copia()   // solo si alguien mas lo sostiene
        }
        almacen.datos.append(x)
    }
}
