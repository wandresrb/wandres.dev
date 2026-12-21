// no merece guardia: el calculo es mas barato que la comparacion
const etiqueta = `${nombre} ${apellido}`

// merece guardia: recorre miles de elementos y ordena
const ordenados = useMemo(() => [...items].sort(porFecha), [items])
