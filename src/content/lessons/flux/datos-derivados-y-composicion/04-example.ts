// Antipatron: la entrada crea un objeto nuevo cada vez ->
// nunca acierta en cache y la funcion de resultado corre siempre.
const malo = createSelector(
  [(s: RootState) => ({ a: s.a, b: s.b })], // referencia nueva en cada llamada
  (par) => calcular(par.a, par.b),
)

// Correcto: entradas estrechas y estables, cada una su propio selector.
const bueno = createSelector(
  [(s: RootState) => s.a, (s: RootState) => s.b],
  (a, b) => calcular(a, b),
)
