func figuraDesde(_ nombre: String) -> any Figura {
    nombre == "circulo" ? Circulo(radio: 1) : Rect(l: 1)
}
