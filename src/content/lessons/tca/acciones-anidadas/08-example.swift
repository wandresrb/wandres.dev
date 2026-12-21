var body: some ReducerOf<Self> {
  Scope(state: \.cabecera, action: \.cabecera) { Cabecera() }  // 1
  Reduce { state, action in                                    // 2 respecto a Scope
    // ...
    return .none
  }
  .ifLet(\.$editor, action: \.editor) { Editor() }             // corre antes que el Reduce
}
