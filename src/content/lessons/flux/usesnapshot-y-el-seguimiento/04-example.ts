import { useSnapshot } from 'valtio'
import { estado } from './store'

function Nombre() {
  const snap = useSnapshot(estado)
  return <span>{snap.perfil.nombre}</span>
}

function Contador() {
  const snap = useSnapshot(estado)
  return <button onClick={() => (estado.contador += 1)}>{snap.contador}</button>
}
