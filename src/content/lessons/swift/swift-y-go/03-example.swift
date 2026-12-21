enum Estado {
    case cargando
    case cargado([Item])
    case fallo(Error)
}
// los estados imposibles no se pueden ni escribir
