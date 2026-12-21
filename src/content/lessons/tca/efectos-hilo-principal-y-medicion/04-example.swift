case .documentosRecibidos(let crudos):
  return .run { send in
    let ordenados = await procesador.preparar(crudos)   // fuera del hilo principal
    await send(.documentosPreparados(ordenados))        // vuelta al actor principal
  }
