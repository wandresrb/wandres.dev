// Regimen 1: estado suelto en la vista
struct EnvioView: View {
    @State private var texto = ""
    var body: some View {
        Button("Enviar") { }.disabled(texto.isEmpty)
    }
}

// Regimen 2: modelo de vista con la regla nombrada
@Observable final class EnvioViewModel {
    var texto = ""
    var puedeEnviar: Bool { !texto.isEmpty }
}

// Regimen 3: la regla vive en un reducer y la mutacion es un dato
@Reducer struct Envio {
    @ObservableState struct State: Equatable {
        var texto = ""
        var puedeEnviar: Bool { !texto.isEmpty }
    }
    enum Action: Equatable { case textoCambio(String), enviarTocado }
}
