import ComposableArchitecture

@Reducer
struct MiFeature {
  @ObservableState
  struct State: Equatable {
    // todo lo que la pantalla necesita saber
  }

  enum Action {
    // todo lo que puede ocurrirle a la pantalla
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      }
    }
  }
}
