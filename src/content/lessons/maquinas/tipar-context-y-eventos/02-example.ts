import { setup, assign } from 'xstate'

type Contexto = {
  consulta: string
  resultados: string[]
  intentos: number
  error: string | null
}

type Evento =
  | { type: 'BUSCAR'; consulta: string }
  | { type: 'CANCELAR' }
  | { type: 'REINTENTAR' }

const buscador = setup({
  types: {
    context: {} as Contexto,       // portador: el objeto vacio nunca se lee
    events: {} as Evento,
    input: {} as { consultaInicial: string },
    tags: {} as 'ocupado' | 'cancelable',
  },
}).createMachine({
  // el context real se construye aqui, y debe encajar con lo declarado
  context: ({ input }) => ({
    consulta: input.consultaInicial,
    resultados: [],
    intentos: 0,
    error: null,
  }),
  initial: 'inactivo',
  states: {
    inactivo: { on: { BUSCAR: 'buscando' } },
    buscando: { tags: ['ocupado', 'cancelable'], on: { CANCELAR: 'inactivo' } },
  },
})
