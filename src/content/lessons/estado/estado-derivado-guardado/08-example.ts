// Derivar: sin cache, siempre correcto.
const visibles = items.filter(coincideConFiltro)

// Memoizar: con cache atada a las entradas, sigue siendo siempre correcto.
const visibles = useMemo(() => items.filter(coincideConFiltro), [items, filtro])

// Materializar: sin vinculo con las entradas, correcto solo hasta el proximo cambio.
const [visibles, setVisibles] = useState(() => items.filter(coincideConFiltro))
