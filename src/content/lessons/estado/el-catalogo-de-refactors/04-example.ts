// Error siete: cuatro banderas admiten dieciseis combinaciones y solo cuatro son legales.
const [cargando, setCargando] = useState(false)
const [error, setError] = useState<string | null>(null)
const [datos, setDatos] = useState<Pedido[] | null>(null)

// Remedio: una union discriminada. Lo imposible deja de ser representable.
type Peticion =
  | { estado: 'inactiva' }
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'lista'; datos: Pedido[] }
