type Contexto = {
  fichaId: string
  precioAceptado: number | null
  intentos: number
}

const leerFicha = fromPromise(({ input, signal }: { input: { id: string }; signal: AbortSignal }) =>
  qc.fetchQuery({
    queryKey: ['ficha', input.id],
    queryFn: () => fetch(`/api/fichas/${input.id}`, { signal }).then((r) => r.json()),
    staleTime: 60_000,
  })
)
