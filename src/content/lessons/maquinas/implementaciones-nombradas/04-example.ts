import { enqueueActions } from 'xstate'

const conOrquestacion = setup({
  types: { context: {} as { articulos: Articulo[]; limite: number }, events: {} as { type: 'PAGAR' } },
  guards: { casiLleno: ({ context }) => context.articulos.length >= context.limite - 1 },
  actions: {
    avisar: (_, params: { texto: string }) => console.log(params.texto),
    prepararPago: enqueueActions(({ check, enqueue }) => {
      if (check('casiLleno')) enqueue({ type: 'avisar', params: { texto: 'carrito casi lleno' } })
      enqueue.assign({ articulos: [] })
      enqueue.raise({ type: 'PAGAR' })
    }),
  },
})
