import { produceWithPatches, applyPatches, enablePatches } from 'immer'
enablePatches()

const [siguiente, parches, inversos] = produceWithPatches(estado, (b) => {
  b.mensajes[id].leido = true
})
// Guardar `inversos` junto al identificador de la operacion en vuelo.
// Al fallar: applyPatches(estadoActual, inversos) — compone con lo ocurrido despues.
