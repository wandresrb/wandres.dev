struct Interruptor: View {
    @Binding var encendido: Bool      // conexión al estado del padre
    var body: some View {
        Toggle("Encendido", isOn: $encendido)
    }
}

struct Panel: View {
    @State private var luz = false     // la fuente de la verdad
    var body: some View {
        VStack {
            Interruptor(encendido: $luz)     // pasa el binding con $
            Text(luz ? "Encendida" : "Apagada")
        }
    }
}
