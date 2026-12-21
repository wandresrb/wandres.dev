HStack {
    Text(titulo)
    Text(subtitulo).layoutPriority(-1)   // este es el que puede ceder
    Image(systemName: "chevron.right")
}
