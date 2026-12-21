// Duplicacion: el mismo hecho custodiado por dos escritores independientes.
const [items, setItems] = useState<Item[]>([])
const [seleccionados, setSeleccionados] = useState<number>(0)

function alternar(id: string) {
  setItems(previos => previos.map(i => (i.id === id ? { ...i, marcado: !i.marcado } : i)))
  setSeleccionados(n => n + 1) // mentira en cuanto se desmarque algo
}

function recargarDesdeServidor(nuevos: Item[]) {
  setItems(nuevos) // esta ruta olvida por completo el recuento
}
