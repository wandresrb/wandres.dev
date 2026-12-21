extension Optional {
  func oLanzar(_ error: @autoclosure () -> Error) throws -> Wrapped {
    guard let valor = self else { throw error() }
    return valor
  }
}

let usuario = try sesion.usuario.oLanzar(ErrorDeSesion.sinUsuario(recopilarContexto()))
