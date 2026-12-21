let identificador = Result { try cobrar(100) }
    .map(\.identificador)                       // transforma el éxito
    .mapError(ErrorDeCaso.pago)                 // traduce el fallo
    .flatMap(registrarEnDisco)                  // encadena otra operación fallable
