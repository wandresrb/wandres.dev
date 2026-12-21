protocol Fabrica {
    associatedtype Producto: Figura
    func crear() -> Producto
}

struct FabricaCirculos: Fabrica {
    func crear() -> some Figura { Circulo(radio: 1) }   // resuelve el asociado
}
