// Uso legitimo: el otro extremo del puente esta fuera del programa.
useEffect(() => {
  const canal = new BroadcastChannel('sesion')
  canal.addEventListener('message', alMensajeDeOtraPestana)
  return () => { canal.removeEventListener('message', alMensajeDeOtraPestana); canal.close() }
}, [])

// Uso ilegitimo: ambos extremos del puente estan dentro del programa.
useEffect(() => { setResumen(construirResumen(lineas)) }, [lineas])
