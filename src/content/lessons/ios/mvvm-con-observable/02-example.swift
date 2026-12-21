@Observable
final class EditorViewModel {
    var titulo = ""
    var cuerpo = ""
    private(set) var guardando = false
    private(set) var error: String?

    var puedeGuardar: Bool { !titulo.isEmpty && cuerpo.count >= 10 }
    var contadorRestante: Int { max(0, 280 - cuerpo.count) }
}

struct TituloView: View {
    let modelo: EditorViewModel
    var body: some View {
        // Solo lee titulo: cambiar cuerpo no invalida esta vista
        Text(modelo.titulo)
    }
}
