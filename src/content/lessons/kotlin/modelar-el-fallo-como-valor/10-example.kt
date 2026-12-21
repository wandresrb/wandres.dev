fun cobrar(t: Tarjeta): Recibo                          // puede lanzar, la firma calla
fun cobrar(t: Tarjeta): Result<Recibo>                  // puede fallar, no dice de que
fun cobrar(t: Tarjeta): Salida<Recibo, ErrorCobro>      // dice exactamente de que
