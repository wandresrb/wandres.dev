let resultado = numeros
    .map { $0 * 2 }        // recorrido 1, array nuevo de n elementos
    .filter { $0 > 10 }    // recorrido 2, array nuevo de k elementos
    .map(String.init)      // recorrido 3, array nuevo de k elementos
