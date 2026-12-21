export const useCarrito = create<Carrito>()((set, get) => ({
  lineas: [],
  cupon: null,
  anadir: (l) => set((s) => ({ lineas: [...s.lineas, l] })),
  aplicarCupon: async (codigo) => {
    const ok = await validarCupon(codigo)
    if (!ok) return
    if (get().lineas.length === 0) return   // el carrito pudo vaciarse durante el await
    set({ cupon: codigo })
  },
}))
