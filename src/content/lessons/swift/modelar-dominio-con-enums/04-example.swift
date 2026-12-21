enum Estado {
    case inicial
    case cargando
    case cargado(articulos: [Articulo])      // no vacio por construccion
    case vacio
    case fallo(Error)
}
