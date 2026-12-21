import { createSlice } from '@reduxjs/toolkit'

const todosSlice = createSlice({
  name: 'todos',
  initialState: { lista: [] as { id: string; hecho: boolean }[] },
  reducers: {
    // Parece mutacion; Immer lo convierte en un nuevo estado inmutable.
    todoAgregado(estado, accion) {
      estado.lista.push(accion.payload)
    },
    todoAlternado(estado, accion) {
      const t = estado.lista.find((x) => x.id === accion.payload)
      if (t) t.hecho = !t.hecho
    },
  },
})
