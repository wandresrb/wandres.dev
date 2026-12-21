// El reducer de Redux es el update de Elm con otra sintaxis:
// misma firma pura (estado, accion) -> estado nuevo
function reducer(estado = { cuenta: 0 }, accion) {
  switch (accion.type) {
    case "INCREMENTAR":
      return { ...estado, cuenta: estado.cuenta + 1 }
    default:
      return estado
  }
}
