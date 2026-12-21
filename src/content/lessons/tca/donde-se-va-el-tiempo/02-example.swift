@ObservableState
struct State: Equatable {
  var filtro = ""
  var documentos: IdentifiedArrayOf<Documento> = []   // 20 000 elementos
  var adjuntoOriginal: Data = Data()                  // 8 MB sin comprimir
}
