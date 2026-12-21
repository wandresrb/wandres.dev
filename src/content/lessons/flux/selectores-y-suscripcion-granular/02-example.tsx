function Cupon() {
  const cupon = useCarrito((s) => s.cupon)           // primitivo: Object.is basta
  const aplicar = useCarrito((s) => s.aplicarCupon)  // funcion estable: nunca re-renderiza
  return <input value={cupon ?? ''} onChange={(e) => aplicar(e.target.value)} />
}
