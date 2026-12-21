d.rechazar(new Error('HTTP 500'))
const roto = await waitFor(actor, (s) => s.matches('fallo'))
expect((roto.context.error as Error).message).toBe('HTTP 500')
