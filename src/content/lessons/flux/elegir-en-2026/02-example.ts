// La hoja mas barata, escrita bien: un contexto por valor y no un contexto para todo.
const TemaCtx = createContext<Tema>('claro')
const SesionCtx = createContext<Sesion | null>(null)

// Separarlos importa mas que memoizar: un cambio de tema no debe tocar
// a quien solo lee la sesion. Un contexto con un objeto de diez campos
// convierte cualquier cambio en un render de todos sus consumidores.
export function useValorTema() {
  const [tema, setTema] = useState<Tema>('claro')
  return useMemo(() => ({ tema, setTema }), [tema]) // referencia estable
}
