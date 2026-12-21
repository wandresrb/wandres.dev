struct Fichero: ~Copyable {
    let descriptor: Int32
    init(abriendo ruta: String) throws { descriptor = try abrir(ruta) }
    consuming func cerrar() { close(descriptor) }
    deinit { close(descriptor) }
}

let f = try Fichero(abriendo: "/tmp/log")
f.cerrar()          // consume el valor
// let g = f        // error: no se puede copiar ni usar tras consumir
