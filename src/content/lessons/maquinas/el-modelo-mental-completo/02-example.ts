// Capa 0 · la quintupla como dato. delta es total por construccion.
type Q = 'inactivo' | 'cobrando' | 'fallido' | 'hecho'
type S = 'PAGAR' | 'OK' | 'ERROR'

const delta: Record<Q, Record<S, Q>> = {
  inactivo: { PAGAR: 'cobrando', OK: 'inactivo', ERROR: 'inactivo' },
  cobrando: { PAGAR: 'cobrando', OK: 'hecho', ERROR: 'fallido' },
  fallido: { PAGAR: 'cobrando', OK: 'fallido', ERROR: 'fallido' },
  hecho: { PAGAR: 'hecho', OK: 'hecho', ERROR: 'hecho' },
}

// Capa 1 · el statechart factoriza: cobrando y fallido son hijos de activo,
// y CANCELAR se declara una sola vez en el padre en lugar de en cada hijo.

// Capa 2 · el interprete de XState. Lo mismo, mas el tiempo y los efectos.
const cobro = setup({
  actors: { cobrar },
  guards: { quedanIntentos: ({ context }) => context.intentos < 3 },
}).createMachine({
  id: 'cobro',
  initial: 'inactivo',
  context: { intentos: 0 },
  states: {
    inactivo: { on: { PAGAR: 'activo' } },
    activo: {
      on: { CANCELAR: 'inactivo' },
      initial: 'cobrando',
      states: {
        cobrando: {
          invoke: { src: 'cobrar', onDone: '#cobro.hecho', onError: 'fallido' },
        },
        fallido: {
          on: { PAGAR: { target: 'cobrando', guard: 'quedanIntentos' } },
        },
      },
    },
    hecho: { type: 'final' },
  },
})

// Capa 3 · el actor. La maquina es logica; el actor es una instancia con
// direccion, buzon y ciclo de vida observable desde fuera.
const actor = createActor(cobro).start()
actor.subscribe((s) => console.log(s.value))
actor.send({ type: 'PAGAR' })
