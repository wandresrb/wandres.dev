function mensajeDeError(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'string') return e
  return 'error desconocido'
}

// en el onError, se estrecha en vez de castear
onError: {
  target: 'fallo',
  actions: assign({ error: ({ event }) => mensajeDeError(event.error) }),
}
