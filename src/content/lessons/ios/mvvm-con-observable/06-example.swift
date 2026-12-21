// El limite de composicion, visto de cerca
@Observable final class FiltroViewModel {
    var texto = ""
    var onCambio: ((String) -> Void)?   // el padre se entera por callback
}

@Observable final class ListaViewModel {
    let filtro = FiltroViewModel()
    private(set) var resultados: [Nota] = []
    init() { filtro.onCambio = { [weak self] t in self?.buscar(t) } }
    private func buscar(_ t: String) { /* ... */ }
}
