enum ErrorArticulos: Error, Equatable {
  case sinConexion
  case noEncontrado
  case servidor(reintentable: Bool)
}
