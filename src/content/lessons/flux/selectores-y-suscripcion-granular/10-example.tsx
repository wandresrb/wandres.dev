// derivar barato sobre un valor ya seleccionado
const lineas = useCarrito((s) => s.lineas)
const total = useMemo(() => lineas.reduce((a, l) => a + l.cantidad, 0), [lineas])
