@Reducer
struct Asistente {
  @ObservableState
  enum State: Equatable {
    case datosPersonales(DatosPersonales.State)
    case direccion(Direccion.State)
    case pago(Pago.State)
    case confirmacion(Confirmacion.State)
  }
}
