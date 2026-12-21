struct Ficha: View {
    var body: some View {
        VStack(alignment: .centroDelIcono) {
            HStack {
                Text("Un rotulo muy largo")
                Image(systemName: "star")
                    .alignmentGuide(.centroDelIcono) { d in d[VerticalAlignment.center] }
            }
            HStack {
                Text("Corto")
                Image(systemName: "heart")
                    .alignmentGuide(.centroDelIcono) { d in d[VerticalAlignment.center] }
            }
        }
    }
}
