import { getInitialSnapshot, getNextSnapshot } from 'xstate'

const s0 = getInitialSnapshot(maquina, undefined)
const s1 = getNextSnapshot(maquina, s0, { type: 'CARGA' })
s1.value   // 'cargando'  -> transicion calculada, cero efectos ejecutados
