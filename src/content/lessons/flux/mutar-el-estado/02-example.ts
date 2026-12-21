// Grieta 1: la mas frecuente. sort y reverse mutan el array recibido.
const ordenar = () => (dispatch, getState) => {
  const lista = getState().tareas.lista
  lista.sort((a, b) => a.orden - b.orden) // muta el store sin despachar nada
  dispatch(listaOrdenada(lista))
}

// Correcto: copia antes de ordenar, y deja que el reducer decida.
const ordenarBien = () => (dispatch, getState) => {
  const ids = [...getState().tareas.lista].sort((a, b) => a.orden - b.orden)
  dispatch(listaOrdenada(ids))
}

// Grieta 2: mutar el borrador y ademas retornar. Immer lo rechaza.
reducers: {
  reiniciada(estado) {
    estado.cargando = false
    return estadoInicial // error: no puedes hacer ambas cosas
  },
}
