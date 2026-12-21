// Fuga: alta sin baja. Cada montaje deja un oyente vivo para siempre.
useEffect(() => {
  window.addEventListener('resize', alRedimensionar)
}, [])

// Simetria restaurada: la funcion devuelta es la baja del contrato.
useEffect(() => {
  window.addEventListener('resize', alRedimensionar)
  return () => window.removeEventListener('resize', alRedimensionar)
}, [])
