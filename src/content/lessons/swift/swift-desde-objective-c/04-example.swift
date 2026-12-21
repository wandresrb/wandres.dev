@objc final class Carrito: NSObject {
    @objc private(set) var total: Double = 0

    @objc(initConDivisa:)
    init(divisa: String) { ... }

    @objc func anadirArticulo(_ nombre: String, cantidad: Int) { ... }

    func recalcular() { ... }        // invisible desde Objective-C
}
