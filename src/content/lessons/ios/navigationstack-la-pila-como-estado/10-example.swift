@Observable
final class Enrutador {
    var path: [Ruta] = []

    func abrir(_ ruta: Ruta) { path.append(ruta) }
    func volverALaRaiz()     { path.removeAll() }
    func cerrarSesion()      { path = [] }
}

// en la vista
NavigationStack(path: $enrutador.path) { Raiz() }
