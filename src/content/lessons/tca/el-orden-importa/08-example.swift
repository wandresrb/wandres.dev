var body: some ReducerOf<Self> {
  Reduce { _, _ in .run { await $0(.rapida) } }   // vuelve primero, quiza
  Reduce { _, _ in .run { await $0(.lenta) } }    // o quiza no
}
