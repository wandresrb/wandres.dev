#expect(throws: ErrorPago.tarjetaCaducada) {
    try pasarela.cobrar(tarjetaVencida)
}

#expect(throws: ErrorPago.self) {          // basta con el tipo
    try pasarela.cobrar(tarjetaSinFondos)
}

#expect(throws: Never.self) {              // afirma que NO lanza
    try validador.comprobar(pedidoCorrecto)
}
