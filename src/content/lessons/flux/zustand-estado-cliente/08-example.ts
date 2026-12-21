import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSesion = create<Sesion>()(
  persist(
    (set) => ({
      usuario: null,
      tema: 'oscuro',
      entrar: (nombre) => set({ usuario: nombre }),
      alternarTema: () => set((s) => ({ tema: s.tema === 'oscuro' ? 'claro' : 'oscuro' })),
    }),
    { name: 'sesion' },  // clave bajo la que se guarda en localStorage
  ),
)
