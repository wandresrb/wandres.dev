// MAL: hidratar via setState notifica a los suscriptores como un cambio real.
store.subscribe((s) => analitica.registrar('cambio_tema', s.tema)) // se dispara al hidratar

// BIEN: inicializa en la construccion, sincrono, sin evento de cambio.
const store = crearStore(rehidratar())

// Si es forzosamente asincrono, marca la hidratacion y guárdala en los efectos.
store.setState({ ...guardado, _hidratando: true })
// dentro del efecto:  if (s._hidratando) return
