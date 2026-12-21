// Lo que escribes
suspend fun cargar(id: Int): Dato {
    val cabecera = pedirCabecera(id)
    val cuerpo = pedirCuerpo(cabecera)
    return unir(cabecera, cuerpo)
}

// Lo que la bajada produce, en pseudocodigo:
//   fun cargar(id: Int, cont: Continuation): Any
//     when (cont.label) {
//       0 -> guardar id; label = 1; return pedirCabecera(id, cont)
//       1 -> recuperar id; label = 2; return pedirCuerpo(cabecera, cont)
//       2 -> recuperar todo; return unir(cabecera, cuerpo)
//     }
