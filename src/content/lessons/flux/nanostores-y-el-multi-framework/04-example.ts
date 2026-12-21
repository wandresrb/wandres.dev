// una isla de React lee y escribe el mismo atomo
import { useStore } from '@nanostores/react'
import { articulos, total, anadir } from '../stores/carrito'

export function Cabecera() {
  const suma = useStore(total)
  const lista = useStore(articulos)
  return <span>{lista.length} articulos por {suma} euros</span>
}
