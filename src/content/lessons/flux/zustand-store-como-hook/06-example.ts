import { persist } from 'zustand/middleware'

export const useAjustes = create(
  persist(
    (set) => ({
      tema: 'oscuro',
      alternar: () => set((s) => ({ tema: s.tema === 'oscuro' ? 'claro' : 'oscuro' })),
    }),
    { name: 'ajustes' },   // clave en localStorage
  ),
)
