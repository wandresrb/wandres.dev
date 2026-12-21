@Reducer
enum Destino {
  case detalle(Detalle)
  case ajustes(Ajustes)
}

// forma manual equivalente, con estado enumerado
Scope(state: \.detalle, action: \.detalle) {
  Detalle()
}
