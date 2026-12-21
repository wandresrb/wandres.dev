import { useStore } from '@nanostores/react'
import { contador } from './store'

function Contador() {
  const valor = useStore(contador)
  return <button onClick={() => contador.set(valor + 1)}>{valor}</button>
}
