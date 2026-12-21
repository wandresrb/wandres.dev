const grados = new Map([...ady].map(([v, s]) => [v, s.size] as const))
const conAristas = [...grados].filter(([, d]) => d > 0).map(([v]) => v)
const impares = [...grados].filter(([, d]) => d % 2 === 1).map(([v]) => v)

const unaPieza = conAristas.length === 0 || alcanzables(conAristas[0], ady).size === conAristas.length
const circuito = unaPieza && impares.length === 0
const camino = unaPieza && impares.length === 2
