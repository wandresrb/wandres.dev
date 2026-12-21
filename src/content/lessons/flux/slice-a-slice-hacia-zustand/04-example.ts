// despues: misma firma, otro dueno; los componentes no se enteran
interface EstadoUi { tema: Tema; setTema: (t: Tema) => void }

export const useUi = create<EstadoUi>((set) => ({
  tema: 'oscuro',
  setTema: (tema) => set({ tema }),
}))

export const useTema = () => useUi((s) => s.tema)
export const useCambiarTema = () => useUi((s) => s.setTema)
