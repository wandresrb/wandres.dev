import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { useSesion } from './stores/sesion'
import { totalConEnvioAtom } from './atoms/checkout'

function Checkout() {
  // servidor: los productos son una cache de una verdad remota
  const { data: productos } = useQuery({ queryKey: ['productos'], queryFn: traerProductos })

  // cliente global: el tema lo posee el cliente y muchos componentes lo leen
  const tema = useSesion((s) => s.tema)

  // formulario y derivado: el total con envio es un grafo de atomos interdependientes
  const total = useAtomValue(totalConEnvioAtom)

  return <Panel tema={tema} productos={productos} total={total} />
}
