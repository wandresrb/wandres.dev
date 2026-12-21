// Contagioso: cada usuario del protocolo se vuelve generico
protocol Fuente {
    associatedtype Elemento
    func siguiente() -> Elemento?
}

// Suficiente en el noventa por ciento de los casos
protocol FuenteDeRegistros {
    func siguiente() -> Registro?
}
