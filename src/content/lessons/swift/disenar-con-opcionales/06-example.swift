enum EstadoPantalla {
    case inactivo
    case cargando
    case cargado([Articulo])
    case fallo(Error)
}
