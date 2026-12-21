func enteros() -> some Collection<Int> {    // opaco, pero con Element fijado
    [1, 2, 3]
}

func sumar(_ xs: some Sequence<Int>) -> Int {
    xs.reduce(0, +)
}
