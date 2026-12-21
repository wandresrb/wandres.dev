var body: some ReducerOf<Self> {
  Scope(state: \.sesion, action: \.sesion) { Sesion() }
  nucleo
  efectosDeRed
  sincronizacion
}

// Cada trozo es un reducer almacenado con su tipo anotado y comprobado aparte
private var nucleo: some ReducerOf<Self> {
  Reduce { state, action in ... }
}
