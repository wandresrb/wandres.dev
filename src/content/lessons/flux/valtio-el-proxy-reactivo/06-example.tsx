import { useSnapshot } from 'valtio'
import { estado } from './store'

function Contador() {
  const snap = useSnapshot(estado)   // instantanea inmutable con tracking de accesos
  return <button onClick={() => (estado.contador += 1)}>{snap.contador}</button>
}
