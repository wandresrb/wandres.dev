import StoreKit

@MainActor
final class Tienda: ObservableObject {
    @Published private(set) var productos: [Product] = []

    private let identificadores = [
        "pro.mensual", "pro.anual", "creditos.100"
    ]

    func cargar() async {
        do {
            let encontrados = try await Product.products(for: identificadores)
            productos = encontrados.sorted { $0.price < $1.price }
        } catch {
            // Sin red o sin tienda disponible: no es un error del usuario
            productos = []
        }
    }
}
