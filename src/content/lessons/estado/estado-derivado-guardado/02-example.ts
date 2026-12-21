// Antipatron: el derivado guardado. Correcto en el instante cero y falso despues.
const [lineas, setLineas] = useState<Linea[]>(inicial)
const [total, setTotal] = useState(() => lineas.reduce((s, l) => s + l.precio * l.cantidad, 0))

function anadirLinea(l: Linea) {
  setLineas(previas => [...previas, l])
  setTotal(t => t + l.precio * l.cantidad) // hay que acordarse, aqui y en todas partes
}

function aplicarDescuento(id: string, factor: number) {
  setLineas(previas => previas.map(l => (l.id === id ? { ...l, precio: l.precio * factor } : l)))
  // olvido tipico: el total ya miente y nada lo señala
}
