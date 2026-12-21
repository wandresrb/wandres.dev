// Descripción mínima del trayecto: identidad, no contenido
enum Paso: Codable, Equatable {
  case perfil(UUID)
  case publicacion(UUID)
  case ajustes
}

extension AppRaiz.State {
  var ruta: [Paso] {
    camino.compactMap { destino in
      switch destino {
      case let .perfil(estado): .perfil(estado.id)
      case let .publicacion(estado): .publicacion(estado.id)
      case .ajustes: .ajustes
      }
    }
  }

  init(ruta: [Paso]) {
    self.init()
    for paso in ruta {
      switch paso {
      case let .perfil(id): camino.append(.perfil(Perfil.State(id: id)))
      case let .publicacion(id): camino.append(.publicacion(Publicacion.State(id: id)))
      case .ajustes: camino.append(.ajustes(Ajustes.State()))
      }
    }
  }
}
