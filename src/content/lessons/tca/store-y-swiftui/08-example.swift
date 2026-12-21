@Reducer
struct Formulario {
  @ObservableState
  struct State: Equatable {
    var nombre = ""
    var recibirCorreos = false
  }
  enum Action: BindableAction {
    case binding(BindingAction<State>)
    case enviarPulsado
  }
  var body: some ReducerOf<Self> {
    BindingReducer()
    Reduce { state, action in
      switch action {
      case .binding: return .none
      case .enviarPulsado: return .none
      }
    }
  }
}

struct FormularioView: View {
  @Bindable var store: StoreOf<Formulario>

  var body: some View {
    Form {
      TextField("Nombre", text: $store.nombre)
      Toggle("Recibir correos", isOn: $store.recibirCorreos)
      Button("Enviar") { store.send(.enviarPulsado) }
    }
  }
}
