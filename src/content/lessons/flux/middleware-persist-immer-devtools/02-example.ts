// la forma esencial: envolver el inicializador y decidir que set recibe el de dentro
const registrar = (f) => (set, get, api) =>
  f(
    (...args) => {
      console.log('antes', get())
      set(...args)
      console.log('despues', get())
    },
    get,
    api,
  )

export const useCarrito = create<Carrito>()(registrar((set) => ({ /* ... */ })))
