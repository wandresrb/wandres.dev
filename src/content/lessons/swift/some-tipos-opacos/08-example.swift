func figura(grande: Bool) -> some Figura {
    if grande { return Rectangulo(ancho: 10, alto: 10) }
    else      { return Circulo(radio: 3) }        // error: tipos distintos
}
