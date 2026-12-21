// Tres ecosistemas sin relacion entre si, escribiendo la misma firma.
// React, en el nucleo del framework y sin citar a nadie:
const [estado, despachar] = useReducer(reducer, inicial)

// Vue con Pinia: la escritura es estrecha y nombrada, la lectura es derivada.
const useCarrito = defineStore('carrito', {
  state: () => ({ items: [] as string[] }),
  getters: { total: (s) => s.items.length },
  actions: { anadir(id: string) { this.items.push(id) } },
})

// Angular con NgRx: la accion es un valor y el reducer sigue siendo puro.
const reducer = createReducer(inicial, on(anadido, (s, a) => ({ ...s, items: [...s.items, a.id] })))
