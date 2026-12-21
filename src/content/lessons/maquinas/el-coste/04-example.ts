// La ceremonia real de produccion: tipar no basta, hay que cablear.
const actor = createActor(maquina, {
  snapshot: cargarSnapshot(),           // rehidratar el estado persistido
  inspect: (ev) => inspector.send(ev),  // conectar el visualizador
})
actor.subscribe((snap) => guardarSnapshot(snap))  // persistir en cada transicion
actor.start()
