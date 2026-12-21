// Antipatron: guardar el objeto seleccionado, que se duplica y envejece
const [seleccionado, setSeleccionado] = useState(null);

// Fuente minima: guardar el id; el objeto se deriva de la coleccion viva
const [seleccionadoId, setSeleccionadoId] = useState(null);
const seleccionado = items.find((i) => i.id === seleccionadoId) ?? null;
