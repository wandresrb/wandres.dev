type ConImmer = [['zustand/immer', never]]

export const crearCarrito: StateCreator<Tienda, ConImmer, [], CarritoSlice> = (set, get) => ({
  lineas: [],
  anadir: (l) => set((s) => { s.lineas.push(l) }),
  vaciarSiSinSesion: () => {
    if (get().usuario === null) set((s) => { s.lineas = [] })   // lee otro slice
  },
})
