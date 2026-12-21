struct Fichero: ~Copyable {
    private let fd: Int32

    init(ruta: String) throws {
        fd = 3   // apertura real omitida
    }

    func leer() -> [UInt8] { [] }

    deinit {
        // close(fd)
    }
}

func procesar() throws {
    let f = try Fichero(ruta: "/tmp/datos")
    _ = f.leer()
    if Bool.random() { return }   // el deinit corre aqui
    _ = f.leer()
}                                  // o aqui, y solo en uno de los dos
