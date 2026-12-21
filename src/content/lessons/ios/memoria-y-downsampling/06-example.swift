let formato = UIGraphicsImageRendererFormat.default()
formato.preferredRange = .standard    // evita el bitmap de gama amplia si no lo necesitas
formato.scale = escala

let renderizador = UIGraphicsImageRenderer(size: destino, format: formato)
let miniatura = renderizador.image { _ in
    original.draw(in: CGRect(origin: .zero, size: destino))
}
