// Antes: un evento por muestra, decenas por segundo, cada uno con su macrostep.
elemento.addEventListener('pointermove', (e) => {
  actor.send({ type: 'MOVER', x: e.clientX, y: e.clientY })
})

// Despues: una muestra por fotograma, con la ultima posicion conocida.
let pendiente: PointerEvent | null = null
elemento.addEventListener('pointermove', (e) => {
  const habiaPendiente = pendiente !== null
  pendiente = e
  if (habiaPendiente) return
  requestAnimationFrame(() => {
    const ultimo = pendiente
    pendiente = null
    if (ultimo) actor.send({ type: 'MOVER', x: ultimo.clientX, y: ultimo.clientY })
  })
})
