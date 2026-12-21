struct Ficha: View {
    let destacada: Bool
    var body: some View {
        VStack {
            Text("Titulo")
            Text("Subtitulo")
            if destacada {
                Image(systemName: "star")
            }
        }
    }
}
