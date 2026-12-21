struct Matriz: Sendable {
    private final class Almacen {
        let datos: UnsafeMutableBufferPointer<Double>
        init(capacidad: Int) {
            datos = .allocate(capacity: capacidad)
            datos.initialize(repeating: 0)
        }
        init(copiando otro: Almacen) {
            datos = .allocate(capacity: otro.datos.count)
            _ = datos.initialize(from: otro.datos)
        }
        deinit { datos.deinitialize(); datos.deallocate() }
    }

    private var almacen: Almacen
    let filas: Int
    let columnas: Int

    init(filas: Int, columnas: Int) {
        self.filas = filas
        self.columnas = columnas
        self.almacen = Almacen(capacidad: filas * columnas)
    }

    subscript(f: Int, c: Int) -> Double {
        get { almacen.datos[f * columnas + c] }
        set {
            if !isKnownUniquelyReferenced(&almacen) {
                almacen = Almacen(copiando: almacen)
            }
            almacen.datos[f * columnas + c] = newValue
        }
    }
}
