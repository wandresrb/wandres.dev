tipoCliente: {
  on: {
    ELEGIR: {
      actions: assign(({ context, event }) => ({
        tipo: event.tipo,
        datos:
          event.tipo === context.tipo
            ? context.datos
            : { ...context.datos, nif: undefined, razonSocial: undefined },
      })),
    },
  },
},
