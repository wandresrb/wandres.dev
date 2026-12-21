// el parametro es del cliente; el resultado es de la cache. No se mezclan.
function usePedidosFiltrados(estado: EstadoPedido) {
  return useQuery({
    queryKey: ['pedidos', estado],
    queryFn: () => api.pedidos(estado),
  })
}
