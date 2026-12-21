function ContadorOsos() {
  const osos = useOsoStore((state) => state.osos)   // solo re-render si osos cambia
  return <h1>{osos} osos</h1>
}

function Boton() {
  const aumentar = useOsoStore((state) => state.aumentar) // la accion es estable
  return <button onClick={aumentar}>uno mas</button>
}
