const instantanea = actorDocumento.getSnapshot()

const acciones = [
  { evento: { type: 'ENVIAR_A_REVISION' } as const, etiqueta: 'Enviar a revision' },
  { evento: { type: 'APROBAR' } as const, etiqueta: 'Aprobar' },
  { evento: { type: 'PUBLICAR' } as const, etiqueta: 'Publicar' },
].filter((a) => instantanea.can(a.evento))
