// Bajo TestClock el orden esta determinado por las duraciones.
// Bajo ImmediateClock ambas vencen a la vez y el orden lo decide el planificador.
return .merge(
  .run { send in try await clock.sleep(for: .seconds(1)); await send(.rapido) },
  .run { send in try await clock.sleep(for: .seconds(3)); await send(.lento) }
)
