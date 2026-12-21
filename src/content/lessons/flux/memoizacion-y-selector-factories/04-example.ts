// La factory: una funcion que fabrica instancias, no una instancia.
export const makeSelectTotalPorCategoria = () =>
  createSelector(
    [(s: RootState) => s.items, (_s: RootState, cat: string) => cat],
    (items, cat) => items.filter((i) => i.cat === cat).length,
  )

function Categoria({ cat }: { cat: string }) {
  // una instancia por componente, estable durante toda su vida
  const selectTotal = useMemo(makeSelectTotalPorCategoria, [])
  const total = useSelector((s: RootState) => selectTotal(s, cat))
  return <Badge n={total} />
}
