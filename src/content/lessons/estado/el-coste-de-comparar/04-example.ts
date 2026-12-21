// ANTIPATRON: comparacion profunda de un estado grande en cada render
const memoizado = useMemo(() => derivar(estado), [JSON.stringify(estado)])
// serializa toda la estructura en cada render para decidir si recalcular
// coste de la guardia: proporcional al estado entero
// coste de derivar: a menudo mucho menor
