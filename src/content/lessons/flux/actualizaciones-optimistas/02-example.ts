// RTK Query: el parche optimista y su reversion precisa.
const api = createApi({
  endpoints: (build) => ({
    marcarLeido: build.mutation<void, { id: string }>({
      query: ({ id }) => ({ url: `/mensajes/${id}/leido`, method: 'POST' }),
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        const parche = dispatch(
          api.util.updateQueryData('listarMensajes', undefined, (borrador) => {
            const m = borrador.find((x) => x.id === id)
            if (m) m.leido = true
          }),
        )
        try {
          await queryFulfilled
        } catch {
          parche.undo() // revierte SOLO esta mutacion, no el estado entero
        }
      },
    }),
  }),
})
