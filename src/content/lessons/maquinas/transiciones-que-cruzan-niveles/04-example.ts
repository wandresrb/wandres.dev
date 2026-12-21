// Salto de pago.validando.basica a pago.rechazado. Traza esperada:
//   exit basica        <- de dentro
//   exit validando        hacia fuera
//   accion de la transicion
//   entry rechazado    <- del dominio hacia la nueva hoja
// NO aparecen ni exit ni entry de pago: pago es el dominio.
