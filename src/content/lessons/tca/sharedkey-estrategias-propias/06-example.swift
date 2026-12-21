struct ConsultaKey<Value: Sendable>: SharedReaderKey {
  let sql: String
  let parametros: [Parametro]
  var id: ID { ID(sql: sql, parametros: parametros) }

  func load(context: LoadContext<Value>, continuation: LoadContinuation<Value>) {
    continuation.resume(with: Result { try baseDeDatos.ejecutar(sql, parametros) })
  }

  func subscribe(context: LoadContext<Value>, subscriber: SharedSubscriber<Value>)
    -> SharedSubscription {
    let observador = baseDeDatos.observar(sql, parametros) { subscriber.yield(with: $0) }
    return SharedSubscription { observador.cancelar() }
  }
}
