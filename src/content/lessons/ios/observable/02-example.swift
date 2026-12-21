import Observation

@Observable
class CarritoModel {
    var items: [String] = []
    var total = 0.0

    func añadir(_ item: String, precio: Double) {
        items.append(item)
        total += precio
    }
}
