// el sustituto no es codigo mas corto: es la ausencia de un ciclo de vida propio
function usePedidos() {
  return useQuery({ queryKey: ['pedidos'], queryFn: api.pedidos, staleTime: 30_000 })
}
