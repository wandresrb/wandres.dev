// Romper un body demasiado grande en piezas con tipo anotado
@Reducer
struct Grande {
  @ObservableState struct State: Equatable { var a = 0 }
  enum Action { case algo }

  var body: some ReducerOf<Self> {
    nucleo
      .ifLet(\.$hoja, action: \.hoja) { Hoja() }
  }

  private var nucleo: some ReducerOf<Self> {
    Reduce { state, action in
      return .none
    }
  }
}
