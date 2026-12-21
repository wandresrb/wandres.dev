type Estado = { valor: number }
const inicial: Estado = { valor: 0 }

function reducer(estado = inicial, accion: { type: string }): Estado {
  switch (accion.type) {
    case 'contador/incrementado':
      return { valor: estado.valor + 1 } // objeto nuevo, jamas mutacion
    default:
      return estado                      // accion desconocida: sin cambios
  }
}
