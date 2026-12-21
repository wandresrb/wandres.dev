// ASESINO 1: la entrada construye. Ninguna clave coincide nunca.
const malo = createSelector(
  [(s: RootState) => ({ ...s.filtros })],  // referencia nueva en cada llamada
  (filtros) => aplicar(filtros),
)

// ASESINO 2: instancia nueva por render. La cache nace vacia cada vez.
function Panel() {
  const sel = createSelector([selectItems], (items) => items.filter(vigente))
  return <Lista items={useSelector(sel)} />
}

// Correcto: entradas estrechas y estables, instancia definida una sola vez.
const selectVigentes = createSelector(
  [(s: RootState) => s.items, (s: RootState) => s.filtros.estado],
  (items, estado) => items.filter((i) => i.estado === estado),
)
