extension ClienteArticulos: TestDependencyKey {
  static let testValue = ClienteArticulos()   // todo inerte: nada funciona
}

extension ClienteArticulos: DependencyKey {
  static let liveValue = ClienteArticulos(
    cargar: { try await Backend.articulos() },
    buscar: { texto, pagina in try await Backend.buscar(texto, pagina) },
    guardar: { articulo in try await Backend.enviar(articulo) }
  )
}
