extension DependencyValues {
  var clienteAPI: ClienteAPI {
    get { self[ClienteAPI.self] }
    set { self[ClienteAPI.self] = newValue }
  }
}
