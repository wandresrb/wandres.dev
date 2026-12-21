extension ClienteArticulos {
  static let previewValue = ClienteArticulos(
    cargar: {
      try await Task.sleep(for: .milliseconds(400))   // deja ver el indicador
      return [.corto, .conTituloMuyLargo, .sinImagen]
    },
    buscar: { texto in Articulo.muestra.filter { $0.titulo.contains(texto) } },
    guardar: { _ in },
    borrar: { _ in }
  )
}
