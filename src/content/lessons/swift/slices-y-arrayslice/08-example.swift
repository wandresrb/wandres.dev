var ultimos: ArraySlice<Registro> = []

func procesar(_ todos: [Registro]) {
    ultimos = todos.suffix(3)     // guarda 3 elementos... y retiene el millon
}
