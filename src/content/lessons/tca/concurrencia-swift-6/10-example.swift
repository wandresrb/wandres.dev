private enum CancelID { case temporizador }

case .iniciarPulsado:
  return .run { send in
    for await _ in self.clock.timer(interval: .seconds(1)) {
      await send(.tick)
    }
  }
  .cancellable(id: CancelID.temporizador)

case .pararPulsado:
  return .cancel(id: CancelID.temporizador)
