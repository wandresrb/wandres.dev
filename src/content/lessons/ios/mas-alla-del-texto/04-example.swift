@Environment(\.accessibilityDifferentiateWithoutColor) private var sinColor

HStack {
    Image(systemName: estado.simbolo)      // forma distinta por estado
        .foregroundStyle(estado.tinte)     // el color solo refuerza
    Text(estado.titulo)                    // y el texto lo dice
    if sinColor { Text(estado.abreviatura).bold() }
}
