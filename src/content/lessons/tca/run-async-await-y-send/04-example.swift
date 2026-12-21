return .run { send in
  await send(.progreso(0))
  let parcial = try await cliente.primeraPagina()
  await send(.pagina(parcial))
  await send(.progreso(50))
  let resto = try await cliente.restoDePaginas()
  await send(.pagina(resto))
  await send(.progreso(100))
}
