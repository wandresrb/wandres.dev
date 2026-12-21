// Cura tres: ajuste durante el render, sin efecto y sin fotograma incoherente.
const [previo, setPrevio] = useState(seleccionId)
if (previo !== seleccionId) {
  setPrevio(seleccionId)
  setOrden('reciente') // se aplica antes del pintado
}

// Cura cuatro: elevar. Un solo custodio, arriba; el hijo propone, no decide.
function CampoNombre({ valor, alCambiar }: { valor: string; alCambiar: (v: string) => void }) {
  return <input value={valor} onChange={e => alCambiar(e.target.value)} />
}
