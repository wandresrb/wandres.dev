// dos features necesitan el mismo pedido: no es estado compartido, es cache
function usarPedido(id: string) {
  return useQuery({ queryKey: ["pedido", id], queryFn: () => traerPedido(id) })
}
// la deduplicacion la hace la cache; ninguna de las dos features posee el dato
// y el ciclo de vida lo dicta la frescura, no el arbol de componentes
