struct Padre: View {
    @State private var texto = ""

    var body: some View {
        Hijo(campo: $texto)          // el hijo recibe acceso, no una copia
    }
}

struct Hijo: View {
    @Binding var campo: String       // no posee el estado, lo alcanza

    var body: some View {
        TextField("Escribe", text: $campo)   // y lo reenvia hacia abajo
    }
}
