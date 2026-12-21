// A mano, fragil: un typo en el type falla en silencio.
dispatch({ type: 'todos/todoAgregado', payload: { id, texto } })

// Con action creator: la forma vive en un solo sitio.
const todoAgregado = (id: string, texto: string) => ({
  type: 'todos/todoAgregado' as const,
  payload: { id, texto },
})

dispatch(todoAgregado('t1', 'leer a Elm'))
