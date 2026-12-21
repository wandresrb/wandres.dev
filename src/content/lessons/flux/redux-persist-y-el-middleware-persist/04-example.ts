import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const usePreferencias = create<Preferencias>()(
  persist(
    (set) => ({ tema: 'claro', idioma: 'es', cambiarTema: (t) => set({ tema: t }) }),
    {
      name: 'preferencias',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ tema: s.tema, idioma: s.idioma }),
      merge: (guardado, actual) => ({ ...actual, ...(guardado as object) }),
    },
  ),
)

// API imperativa que anade el middleware
usePreferencias.persist.hasHydrated()
usePreferencias.persist.rehydrate()
usePreferencias.persist.clearStorage()
