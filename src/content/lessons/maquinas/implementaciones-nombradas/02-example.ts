import { setup, assign, and, not } from 'xstate'

type Articulo = { id: string; precio: number }

const carrito = setup({
  types: {
    context: {} as { articulos: Articulo[]; limite: number },
    events: {} as
      | { type: 'ANADIR'; articulo: Articulo }
      | { type: 'QUITAR'; id: string }
      | { type: 'PAGAR' },
  },
  actions: {
    // no menciona el evento: recibe el articulo como parametro
    anadirArticulo: assign({
      articulos: ({ context }, params: { articulo: Articulo }) => [
        ...context.articulos,
        params.articulo,
      ],
    }),
    registrar: (_, params: { etiqueta: string }) => console.log(params.etiqueta),
  },
  guards: {
    cabeUnoMas: ({ context }) => context.articulos.length < context.limite,
    superaMinimo: ({ context }, params: { minimo: number }) =>
      context.articulos.reduce((s, a) => s + a.precio, 0) >= params.minimo,
    carritoVacio: ({ context }) => context.articulos.length === 0,
  },
}).createMachine({
  context: { articulos: [], limite: 10 },
  initial: 'comprando',
  states: {
    comprando: {
      on: {
        ANADIR: {
          guard: 'cabeUnoMas',
          // aqui event SI esta estrechado: params se calcula en el sitio que lo sabe
          actions: [
            { type: 'anadirArticulo', params: ({ event }) => ({ articulo: event.articulo }) },
            { type: 'registrar', params: { etiqueta: 'articulo anadido' } },
          ],
        },
        PAGAR: {
          guard: and([not('carritoVacio'), { type: 'superaMinimo', params: { minimo: 20 } }]),
          target: 'pagando',
        },
      },
    },
    pagando: {},
  },
})
