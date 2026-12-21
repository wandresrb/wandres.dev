// grano grueso: el cambio invalida la funcion entera
function Panel() {
  const [n, setN] = useState(0)
  const etiqueta = formatear(n)      // se recalcula en cada render
  return <div>{etiqueta}<Hijo /></div>  // Hijo tambien se re-ejecuta
}
