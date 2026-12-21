import { defineStore } from 'pinia'

export const useTareas = defineStore('tareas', {
  state: () => ({ lista: [] as Tarea[], cargando: false }),

  // getters: estado derivado y memoizado, el equivalente de createSelector
  getters: {
    pendientes: (s) => s.lista.filter((t) => !t.hecha).length,
  },

  // acciones: asincronas y con escritura directa, sin mutation intermedia
  actions: {
    async cargar() {
      this.cargando = true
      this.lista = await traerTareas()
      this.cargando = false
    },
    completar(id: string) {
      const tarea = this.lista.find((t) => t.id === id)
      if (tarea) tarea.hecha = true
    },
  },
})
