// Al pasar a segundo plano
try? Data(JSONEncoder().encode(store.camino)).write(to: .sesion)

// Al arrancar
let camino = (try? JSONDecoder().decode(
  StackState<Tienda.Camino.State>.self, from: Data(contentsOf: .sesion)
)) ?? StackState()
