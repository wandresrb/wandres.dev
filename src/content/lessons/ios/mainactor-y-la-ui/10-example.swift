@MainActor
final class Catalogo {
    var items: [Item] = []

    nonisolated let idioma: String            // inmutable: seguro fuera

    nonisolated func normalizar(_ s: String) -> String {
        s.folding(options: .diacriticInsensitive, locale: nil)
    }
}
