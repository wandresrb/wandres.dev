func imprimirTodos<each T>(_ valores: repeat each T) {
    for valor in repeat each valores {
        print(valor)
    }
}

imprimirTodos(1, "dos", 3.0, true)
