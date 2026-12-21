enum Action: BindableAction {
  case binding(BindingAction<State>)
  case guardarPulsado
}
