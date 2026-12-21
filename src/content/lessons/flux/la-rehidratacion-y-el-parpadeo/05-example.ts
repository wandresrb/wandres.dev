// Retener solo lo que depende del dato, y reservar su hueco.
function Carrito() {
  const listo = useHidratado()
  const lineas = usePreferencias((s) => s.lineas)
  // el hueco tiene las mismas dimensiones que el contenido final
  if (!listo) return h('div', { className: 'h-12 w-24 animate-pulse rounded' })
  return h(Contador, { n: lineas.length })
}
