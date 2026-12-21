// Los tres escondites, con su baja correspondiente.
useEffect(() => {
  const id = setInterval(refrescar, 1000)
  const cancelar = store.subscribe(alCambiar)
  const control = new AbortController()
  fetch('/api/datos', { signal: control.signal }).then(procesar).catch(ignorarAborto)
  return () => { clearInterval(id); cancelar(); control.abort() }
}, [])
