extension ClienteArticulos: TestDependencyKey {
  static let testValue = ClienteArticulos(
    cargar: unimplemented("ClienteArticulos.cargar", placeholder: []),
    buscar: unimplemented("ClienteArticulos.buscar", placeholder: []),
    guardar: unimplemented("ClienteArticulos.guardar"),
    borrar: unimplemented("ClienteArticulos.borrar")
  )
}
