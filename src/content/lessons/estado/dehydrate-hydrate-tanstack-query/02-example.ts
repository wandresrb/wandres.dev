// Servidor: instancia nueva. Navegador: instancia unica y estable.
let clienteNavegador: QueryClient | undefined

export function obtenerCliente() {
  const crear = () =>
    new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000 } },
    })

  if (typeof window === 'undefined') return crear() // por peticion
  return (clienteNavegador ??= crear())             // una sola vez
}
