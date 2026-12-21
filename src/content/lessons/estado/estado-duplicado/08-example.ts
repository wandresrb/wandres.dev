// Copia legitima: original y borrador son dos hechos distintos con nombres distintos.
const [guardado, setGuardado] = useState<Perfil>(perfilRemoto)
const [borrador, setBorrador] = useState<Perfil>(perfilRemoto)

const hayCambios = borrador !== guardado
function confirmar() { setGuardado(borrador) }  // momento explicito de aceptacion
function descartar() { setBorrador(guardado) }  // momento explicito de renuncia
