import { waitFor } from 'xstate'

const renovando = (s: any) => s.matches('refrescando') || s.matches('esperandoReintento')

async function credencialEstable() {
  if (renovando(actorAuth.getSnapshot())) {
    await waitFor(actorAuth, (s) => !renovando(s), { timeout: 15_000 })
  }
  return actorAuth.getSnapshot()
}

export async function peticion(url: string, init: RequestInit = {}, reintentada = false) {
  const previo = await credencialEstable()
  if (!previo.matches('autenticado')) throw new Error('sin sesion')

  const res = await fetch(url, { ...init, credentials: 'include' })
  if (res.status !== 401 || reintentada) return res

  actorAuth.send({ type: 'RENOVAR' })
  const posterior = await waitFor(actorAuth, (s) => !renovando(s), { timeout: 15_000 })
  if (!posterior.matches('autenticado')) throw new Error('sesion terminada')
  return peticion(url, init, true)
}
