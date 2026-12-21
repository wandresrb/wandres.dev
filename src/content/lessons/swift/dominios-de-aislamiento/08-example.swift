@MainActor
protocol Presentable {          // el protocolo arrastra a sus conformantes
    func presentar()
}

struct Panel: Presentable {
    func presentar() { }        // aislada al actor principal sin escribirlo
}

extension Panel {
    func refrescar() { }        // hereda el dominio del tipo, no del archivo
}
