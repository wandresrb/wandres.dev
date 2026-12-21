// Error uno, forma canonica: dos representaciones con distinto numero de escritores.
const [items, setItems] = useState<Item[]>([])
const [pendientes, setPendientes] = useState(0)

// Remedio: la coleccion es la propietaria y el recuento pasa a ser una lectura.
const pendientes = items.filter(i => !i.completado).length
