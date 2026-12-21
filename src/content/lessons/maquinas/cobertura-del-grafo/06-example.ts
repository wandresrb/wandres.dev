const declarados = Object.keys(pedido.config.states ?? {})
const inalcanzables = declarados.filter((s) => !alcanzables.has(JSON.stringify(s)))
expect(inalcanzables).toEqual([])

const callejones = Object.values(mapa)
  .filter((nodo) => Object.keys(nodo.transitions).length === 0)
  .filter((nodo) => nodo.state.status !== 'done')
  .map((nodo) => JSON.stringify(nodo.state.value))
expect(callejones).toEqual([])
