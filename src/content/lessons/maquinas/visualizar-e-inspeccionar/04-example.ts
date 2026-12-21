const actor = createActor(maquina, {
  inspect: (ev) => {
    if (ev.type === '@xstate.snapshot') {
      console.log('nuevo estado', ev.snapshot.value)
    }
    if (ev.type === '@xstate.event') {
      console.log('evento recibido', ev.event.type)
    }
  },
})
