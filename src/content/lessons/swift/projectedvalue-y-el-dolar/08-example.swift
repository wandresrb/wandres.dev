struct Contador: View {
    @Binding var valor: Int
    var body: some View { Stepper("Valor: \(valor)", value: $valor) }
}

struct Padre: View {
    @State private var n = 0
    // La proyeccion de n es un Binding y Contador la recibe tal cual
    var body: some View { Contador(valor: $n) }
}
