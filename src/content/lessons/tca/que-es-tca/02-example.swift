import ComposableArchitecture
import SwiftUI

@Reducer
struct Contador {
  @ObservableState
  struct State: Equatable {
    var cuenta = 0
  }

  enum Action {
    case incremento
    case decremento
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .incremento:
        state.cuenta += 1
        return .none
      case .decremento:
        state.cuenta -= 1
        return .none
      }
    }
  }
}
