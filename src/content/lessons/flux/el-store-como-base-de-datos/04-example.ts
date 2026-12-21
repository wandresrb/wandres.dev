// La cache conserva el valor del servidor; el borrador es estado propio.
const { data: perfil } = useObtenerPerfilQuery(id)
const [borrador, setBorrador] = useState(null)
const valor = borrador ?? perfil

// Guardar reconcilia de forma explicita; descartar vuelve al original
// porque el original nunca fue sobrescrito por el borrador.
const guardar = () => actualizarPerfil({ id, ...borrador })
const descartar = () => setBorrador(null)
