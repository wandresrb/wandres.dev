@SceneStorage("pila") private var pilaGuardada: Data?

NavigationStack(path: $path) { Raiz() }
    .onChange(of: path) { _, _ in pilaGuardada = guardable }
    .task { if let d = pilaGuardada { restaurar(desde: d) } }
