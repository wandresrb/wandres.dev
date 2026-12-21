import { fromPromise } from 'xstate'

const buscar = fromPromise(
  async ({ input, signal }: { input: { q: string }; signal: AbortSignal }) => {
    // signal se aborta si la maquina sale de cargando antes de resolver
    const res = await fetch(`/api/search?q=${input.q}`, { signal })
    return (await res.json()) as Resultado[]
  },
)
