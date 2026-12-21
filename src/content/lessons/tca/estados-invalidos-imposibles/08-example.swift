switch store.carga {
case .noSolicitada:
  ContenidoVacio()
case .cargando:
  ProgressView()
case .cargada(let articulos):
  Lista(articulos: articulos)
case .fallida(let mensaje):
  VistaDeError(mensaje: mensaje)
}
