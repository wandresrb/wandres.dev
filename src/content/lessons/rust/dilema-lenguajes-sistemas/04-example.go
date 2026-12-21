// Go: imposible tener un puntero colgante. El GC vela por la memoria.
func procesar(datos []byte) []byte {
    salida := make([]byte, len(datos)) // reservado en el heap gestionado
    copy(salida, datos)
    return salida                      // el GC liberara esto cuando nadie lo use
}
