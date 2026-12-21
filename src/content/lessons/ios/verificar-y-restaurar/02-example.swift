@MainActor
final class Derechos: ObservableObject {
    @Published private(set) var activos: Set<String> = []

    func recalcular() async {
        var vigentes: Set<String> = []
        for await verificacion in Transaction.currentEntitlements {
            guard case .verified(let transaccion) = verificacion else { continue }
            guard transaccion.revocationDate == nil else { continue }
            vigentes.insert(transaccion.productID)
        }
        activos = vigentes
    }

    var tieneAccesoPro: Bool {
        !activos.isDisjoint(with: ["pro.mensual", "pro.anual", "pro.vitalicio"])
    }
}
