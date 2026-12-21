AsyncImage(url: URL(string: "https://ejemplo.com/foto.jpg")) { imagen in
    imagen.resizable().scaledToFill()
} placeholder: {
    ProgressView()
}
