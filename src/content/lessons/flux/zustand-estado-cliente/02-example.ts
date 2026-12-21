import { create } from 'zustand'

type Sesion = {
  usuario: string | null
  tema: 'claro' | 'oscuro'
  entrar: (nombre: string) => void
  alternarTema: () => void
}

export const useSesion = create<Sesion>((set) => ({
  usuario: null,
  tema: 'oscuro',
  entrar: (nombre) => set({ usuario: nombre }),          // set fusiona superficialmente
  alternarTema: () => set((s) => ({ tema: s.tema === 'oscuro' ? 'claro' : 'oscuro' })),
}))
