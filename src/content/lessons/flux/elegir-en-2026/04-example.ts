// La frontera de escritura no la da la libreria: la das tu, en cualquiera de ellas.
// Zustand sin frontera: cualquiera escribe lo que quiera desde donde quiera.
const malo = create((set) => ({ items: [], set }))

// Zustand con frontera: acciones nombradas y nada de set desnudo hacia fuera.
const useCarrito = create<Estado>((set, get) => ({
  items: [],
  anadir: (id: string) => set({ items: [...get().items, id] }),
  vaciar: () => set({ items: [] }),
}))

// La diferencia no aparece en el paquete ni en el rendimiento:
// aparece a los dos anos, cuando alguien pregunta quien vacio el carrito.
