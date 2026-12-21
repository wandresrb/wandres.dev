struct LlaveroKey<Value: Codable & Sendable>: SharedKey {
  let servicio: String
  let cuenta: String

  struct ID: Hashable { let servicio: String; let cuenta: String }
  var id: ID { ID(servicio: servicio, cuenta: cuenta) }

  func load(context: LoadContext<Value>, continuation: LoadContinuation<Value>) {
    do {
      guard let datos = try Llavero.leer(servicio: servicio, cuenta: cuenta)
      else { return continuation.resumeReturningInitialValue() }
      continuation.resume(returning: try JSONDecoder().decode(Value.self, from: datos))
    } catch {
      continuation.resume(throwing: error)
    }
  }

  func save(_ value: Value, context: SaveContext, continuation: SaveContinuation) {
    do {
      let datos = try JSONEncoder().encode(value)
      switch context {
      case .didSet:         // mutación corriente: se puede diferir y agrupar
        programador.agrupar(durante: .seconds(1)) { escribir(datos) }
      case .userInitiated:  // guardado explícito: hay que escribir ahora
        try escribir(datos)
      }
      continuation.resume()
    } catch {
      continuation.resume(throwing: error)
    }
  }

  // el llavero no emite notificaciones de cambio: suscripción vacía
  func subscribe(context: LoadContext<Value>, subscriber: SharedSubscriber<Value>)
    -> SharedSubscription { SharedSubscription {} }
}

extension SharedKey {
  static func llavero<V: Codable & Sendable>(servicio: String, cuenta: String) -> Self
  where Self == LlaveroKey<V> { LlaveroKey(servicio: servicio, cuenta: cuenta) }
}
