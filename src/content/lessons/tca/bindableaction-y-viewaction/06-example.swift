@Reducer
struct Contador {
  @ObservableState
  struct State: Equatable { var cuenta = 0 }

  enum Action: ViewAction {
    case view(View)
    case _internal(Internal)

    enum View: Equatable {
      case incrementarPulsado
      case reiniciarPulsado
    }
    enum Internal: Equatable {
      case tickRecibido
    }
  }
}

@ViewAction(for: Contador.self)
struct ContadorView: View {
  let store: StoreOf<Contador>
  var body: some View {
    VStack {
      Text("\(store.cuenta)")
      Button("Mas") { send(.incrementarPulsado) }
      Button("Reiniciar") { send(.reiniciarPulsado) }
    }
  }
}
