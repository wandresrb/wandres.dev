case .alAparecer:
  return .run { send in
    for await _ in clock.timer(interval: .seconds(1)) {
      await send(.tic)
    }
  }
  .cancellable(id: CancelID.reloj)
