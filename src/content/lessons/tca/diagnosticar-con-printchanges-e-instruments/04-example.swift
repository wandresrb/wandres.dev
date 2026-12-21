struct Cronometrado<Base: Reducer>: Reducer {
  let base: Base
  let umbral: Duration

  func reduce(into state: inout Base.State, action: Base.Action) -> Effect<Base.Action> {
    let inicio = ContinuousClock.now
    let efecto = base.reduce(into: &state, action: action)
    let transcurrido = ContinuousClock.now - inicio
    if transcurrido > umbral {
      print("[lento] \(transcurrido) por \(String(describing: action).prefix(80))")
    }
    return efecto
  }
}

extension Reducer {
  func cronometrado(umbral: Duration = .milliseconds(2)) -> some Reducer<State, Action> {
    Cronometrado(base: self, umbral: umbral)
  }
}
