actor Sesion {                       // identidad + aislamiento
    private var solicitudes = 0
    func registrar() { solicitudes += 1 }
}

struct Peticion: Sendable {          // valor: se copia, viaja libre
    let url: URL
    let cabeceras: [String: String]
}
