import { create } from 'zustand';

const useCarrito = create<CarritoState>((set) => ({
  items: [],
  add: (i) => set((s) => ({ items: [...s.items, i] })),
}));

// este componente SOLO se re-renderiza si cambia el numero de items
const total = useCarrito((s) => s.items.length);
