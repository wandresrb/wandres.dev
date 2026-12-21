// artesanal: constante, creador, y un switch que copia a mano cada nivel
const AÑADIR = 'carrito/anadir'
const anadir = (id) => ({ type: AÑADIR, payload: id })

function carrito(estado = { lineas: [] }, accion) {
  switch (accion.type) {
    case AÑADIR:
      return { ...estado, lineas: [...estado.lineas, { id: accion.payload, n: 1 }] }
    default:
      return estado
  }
}
