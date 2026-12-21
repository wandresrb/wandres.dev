// Bajo TestClock late una vez por segundo.
// Bajo ImmediateClock gira sin freno y el test se ahoga en acciones.
return .run { send in
  for await _ in clock.timer(interval: .seconds(1)) {
    await send(.tick)
  }
}
.cancellable(id: CancelID.temporizador)
