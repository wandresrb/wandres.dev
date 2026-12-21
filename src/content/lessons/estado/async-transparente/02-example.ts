// el modelo explicito: el valor y su ausencia viajan juntos
type Remoto<T> =
  | { estado: 'cargando' }
  | { estado: 'error'; error: Error }
  | { estado: 'listo'; dato: T }

const usuario = useQuery(...)   // Remoto<Usuario>
const pedidos = useQuery(...)   // Remoto<Pedido[]>
// para derivar cualquier cosa hay que resolver antes cuatro combinaciones
