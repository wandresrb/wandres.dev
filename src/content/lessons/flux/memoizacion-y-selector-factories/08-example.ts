// Instrumentacion minima: cuantas veces recomputa de verdad.
let recomputos = 0
const selectCaro = createSelector([selectA, selectB], (a, b) => {
  recomputos += 1
  return derivar(a, b)
})
// Comparar recomputos contra el numero de despachos revela la tasa de aciertos.
