actor ProcesadorDeDocumentos {
  func preparar(_ crudos: [DocumentoCrudo]) -> IdentifiedArrayOf<Documento> {
    IdentifiedArray(
      uniqueElements: crudos.map(Documento.init).sorted { $0.modificado > $1.modificado }
    )
  }
}
