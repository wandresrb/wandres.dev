import { fromPromise } from 'xstate'

const cargarUsuario = fromPromise(
  async ({ input, signal }: { input: { id: string }; signal: AbortSignal }) => {
    const res = await fetch(`/api/users/${input.id}`, { signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return (await res.json()) as Usuario
  },
)
