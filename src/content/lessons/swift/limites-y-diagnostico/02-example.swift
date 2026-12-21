// Un error real: la segunda linea no produce una vista
VStack {
    Text("Hola")
    print("depurando")
    Text("Adios")
}
// Mensaje tipico: no se puede inferir el tipo de retorno de la clausura,
// senalando la llave de apertura del VStack y no la linea culpable
