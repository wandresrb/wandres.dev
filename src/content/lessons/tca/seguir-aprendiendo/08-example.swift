// Semana 4, entregable: escribe esto de memoria antes de abrir la documentacion
@Reducer struct Feature {
  @ObservableState struct State: Equatable { }
  enum Action { }
  var body: some ReducerOf<Self> { Reduce { state, action in .none } }
}
// Si dudaste en la firma de body o en el retorno del Reduce, ahi esta tu hueco
