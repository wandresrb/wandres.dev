const linea = []

const actor = createActor(maquina, {
  inspect: (ev) => {
    if (ev.type === '@xstate.event') {
      linea.push({ tipo: 'evento', valor: ev.event.type })
    }
    if (ev.type === '@xstate.snapshot') {
      linea.push({ tipo: 'estado', valor: ev.snapshot.value })
    }
  },
})
