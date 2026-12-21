func partes() -> (some Collection<Int>, some Figura) {
    ([1, 2, 3], Rectangulo(ancho: 1, alto: 1))
}

func quiza() -> (some Figura)? {
    Rectangulo(ancho: 2, alto: 2)
}
