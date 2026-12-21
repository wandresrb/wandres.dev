// Refactor: el array es el propietario, el recuento es una lectura.
const [items, setItems] = useState<Item[]>([])
const seleccionados = items.filter(i => i.marcado).length // ya no puede mentir

function alternar(id: string) {
  setItems(previos => previos.map(i => (i.id === id ? { ...i, marcado: !i.marcado } : i)))
}

function recargarDesdeServidor(nuevos: Item[]) {
  setItems(nuevos) // ninguna ruta puede olvidarse de nada
}
