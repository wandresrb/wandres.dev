@ObservableState
struct State: Equatable {
  var titulo = ""
  var elementos: IdentifiedArrayOf<Elemento> = []
  @ObservationStateIgnored var cacheDeMedidas: [UUID: CGSize] = [:]
}
