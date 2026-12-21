let macrosteps = 0
const observado = createActor(maquina, {
  inspect: (ev) => {
    if (ev.type === '@xstate.microstep') macrosteps++
  },
}).start()

macrosteps = 0
observado.send({ type: 'CONFIRMAR_PEDIDO' })
queueMicrotask(() => console.log('macrosteps por gesto', macrosteps))
