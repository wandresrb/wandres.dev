@MainActor
func ordenar() async {
    // await, pero cero suspensiones: bloquea el actor principal
    lista = await ordenarTodo(millonDeElementos)
}

func ordenarTodo(_ xs: [Item]) async -> [Item] {
    xs.sorted { $0.peso < $1.peso }   // puro cálculo, ninguna suspensión
}
