// El patron crudo que react-redux automatiza por dentro.
let anterior = selector(store.getState())

const cancelar = store.subscribe(() => {
  const actual = selector(store.getState())
  if (actual !== anterior) {   // solo si lo que me importa cambio
    anterior = actual
    renderizar(actual)         // recalculo la vista con el nuevo valor
  }
})
