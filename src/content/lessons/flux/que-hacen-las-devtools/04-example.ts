// Rompe la observabilidad: previo y siguiente son el mismo objeto.
function malReducer(state: Carrito, accion: Accion): Carrito {
  state.items.push(accion.payload)
  return state
}

// La preserva: el estado anterior queda intacto y comparable.
function bienReducer(state: Carrito, accion: Accion): Carrito {
  return { ...state, items: [...state.items, accion.payload] }
}
