// Antipatron cuarto: el efecto que mantiene el derivado. Correcto un render tarde.
useEffect(() => {
  setTotal(lineas.reduce((s, l) => s + l.precio * l.cantidad, 0))
}, [lineas])

// Alternativa: la relacion se evalua en la lectura y no existe el intervalo mentiroso.
const total = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0)
