// Instrumentar un nodo concreto para ver cuando se recalcula y por que.
const totalTrazado = createMemo(() => {
  const valor = lineas().reduce((s, l) => s + l.precio, 0)
  console.log('recalculo del total', valor, 'lineas:', lineas().length)
  return valor
})

// Ver la propagacion completa de una escritura: cuantos efectos despierta.
batch(() => {
  console.time('propagacion')
  setLineas([...lineas(), nueva])
  console.timeEnd('propagacion')
})
