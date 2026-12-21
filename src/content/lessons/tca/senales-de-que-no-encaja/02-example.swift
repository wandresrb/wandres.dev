case .aparecio:
  return .run { _ in
    let datos = try await ServicioLegado.shared.cargar()
    ServicioLegado.shared.cache = datos   // mutación fuera del reducer
    NotificationCenter.default.post(name: .datosListos, object: nil)
  }
