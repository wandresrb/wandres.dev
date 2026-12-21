var body: some ReducerOf<Self> {
  Reduce { state, action in ... }
    ._printChanges()                 // accion mas diff completo
    // ._printChanges(.actionLabels) // solo la etiqueta de la accion
}
