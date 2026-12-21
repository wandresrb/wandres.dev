export const crearCarrito =
  (inicial: Linea[] = []): StateCreator<Tienda, [], [], CarritoSlice> =>
  (set, get) => ({
    lineas: inicial,
    anadir: (l) => set((s) => ({ lineas: [...s.lineas, l] })),
    vaciarSiSinSesion: () => {
      if (get().usuario === null) set({ lineas: [] })
    },
  })

export const useTienda = create<Tienda>()((...a) => ({
  ...crearAuth(...a),
  ...crearCarrito(lineasDelServidor)(...a),
}))
