@Environment(\.dynamicTypeSize) private var tamano

var body: some View {
    if tamano.isAccessibilitySize {
        VStack(alignment: .leading) { contenido }
    } else {
        HStack { contenido }
    }
}
