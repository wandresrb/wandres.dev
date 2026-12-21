import { proxy, snapshot } from 'valtio'

const estado = proxy({ perfil: { nombre: 'Ada' }, contador: 0 })

const a = snapshot(estado)
estado.contador += 1
const b = snapshot(estado)

a === b            // false: la raiz cambio
a.perfil === b.perfil  // true: esa rama no fue tocada
