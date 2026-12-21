ZStack(alignment: .bottomTrailing) {
    imagen
    insignia
}

Color.clear.frame(width: 200, height: 120)
    .overlay(alignment: .topLeading) { etiqueta }
