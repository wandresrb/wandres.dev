var iterador = numeros.makeIterator()
while let n = iterador.next() {   // next devuelve Int?; el nil corta el bucle
    print(n)
}
