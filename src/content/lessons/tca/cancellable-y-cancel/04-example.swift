case .pantallaDesaparecio:
  return .merge(
    .cancel(id: CancelID.reloj),
    .cancel(id: CancelID.sondeo)
  )
