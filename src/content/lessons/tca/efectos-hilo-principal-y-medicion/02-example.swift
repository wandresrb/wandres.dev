case .documentosRecibidos(let crudos):
  // Todo esto ocurre en el hilo principal, entre dos fotogramas.
  state.documentos = IdentifiedArray(
    uniqueElements: crudos
      .map(Documento.init)
      .sorted { $0.modificado > $1.modificado }
  )
  return .none
