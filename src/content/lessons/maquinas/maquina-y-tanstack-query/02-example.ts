import { QueryClient } from '@tanstack/query-core'
import { setup, fromPromise, assign } from 'xstate'

export const qc = new QueryClient()

const leerPerfil = fromPromise(({ input, signal }: { input: { id: string }; signal: AbortSignal }) =>
  qc.fetchQuery({
    queryKey: ['perfil', input.id],
    queryFn: () => fetch(`/api/perfil/${input.id}`, { signal }).then((r) => r.json()),
    staleTime: 30_000,
  })
)
