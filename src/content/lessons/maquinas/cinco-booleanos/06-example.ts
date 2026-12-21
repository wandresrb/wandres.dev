type Estado =
  | { status: 'inactivo' }
  | { status: 'cargando' }
  | { status: 'error'; mensaje: string }
  | { status: 'exito'; datos: Dato[] }   // vacio es datos.length === 0

const [estado, setEstado] = useState<Estado>({ status: 'inactivo' })
