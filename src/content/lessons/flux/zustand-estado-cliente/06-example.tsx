import { useShallow } from 'zustand/react/shallow'

// sin useShallow, este objeto nuevo en cada render dispararia renders de mas
const { usuario, tema } = useSesion(
  useShallow((s) => ({ usuario: s.usuario, tema: s.tema })),
)
