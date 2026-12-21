guards: {
  datosValidos: ({ event }) =>
    event.type === 'SIGUIENTE' && esquemaDatos.safeParse(event.parche).success,
}
