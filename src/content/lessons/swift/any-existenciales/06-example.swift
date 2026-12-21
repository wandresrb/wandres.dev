final class Nodo {
    var contenido: any Figura                 // el tipo varia por nodo
    var siguiente: Nodo?
    init(_ c: any Figura) { contenido = c; siguiente = nil }
}
