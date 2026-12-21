func acumular(en total: inout Int, con accion: @escaping (Int) -> Void) {
  // accion no puede capturar `total`
}

func acumularAhora(en total: inout Int, con accion: (Int) -> Void) {
  accion(total)   // aqui si, porque el acceso sigue vigente
}
