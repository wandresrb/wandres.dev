// Marcar la parte no urgente permite que el teclado no espere a la lista.
const [texto, setTexto] = useState("")
const [consulta, setConsulta] = useState("")
const [pendiente, empezarTransicion] = useTransition()

function alEscribir(v: string) {
  setTexto(v)                                   // urgente: se ve ya
  empezarTransicion(() => setConsulta(v))       // no urgente: puede esperar
}
// Mientras la transicion trabaja, la lista antigua sigue en pantalla,
// visible y utilizable, y pendiente vale true para poder atenuarla.
