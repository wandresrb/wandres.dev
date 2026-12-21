extension ClienteArticulos: DependencyKey {
  static let liveValue = ClienteArticulos(
    cargar: { try await Backend.articulos() },
    buscar: { texto in try await Backend.buscar(texto) },
    guardar: { articulo in try await Backend.enviar(articulo) },
    borrar: { id in try await Backend.borrar(id) }
  )
}
