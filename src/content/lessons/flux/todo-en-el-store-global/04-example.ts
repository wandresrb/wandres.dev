// Sintoma: el borrador de un formulario viviendo en el store global.
const formSlice = createSlice({
  name: 'form',
  initialState: { nombre: '', email: '', tocado: false, error: null },
  reducers: {
    setNombre: (e, a) => { e.nombre = a.payload },
    setEmail: (e, a) => { e.email = a.payload },
    limpiar: () => estadoInicial, // esta accion delata el problema
  },
})

// Refactor: el borrador es local; lo global es el hecho consumado.
const [borrador, setBorrador] = useState({ nombre: '', email: '' })
const enviar = () => dispatch(perfilActualizado(borrador))
