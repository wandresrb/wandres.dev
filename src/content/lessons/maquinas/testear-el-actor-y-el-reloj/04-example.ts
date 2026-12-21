import { createActor, waitFor, toPromise } from 'xstate'

test('la carga termina en exito', async () => {
  const actor = createActor(maquinaCarga).start()
  actor.send({ type: 'CARGAR', id: '7' })

  const snap = await waitFor(actor, (s) => s.matches('exito'), { timeout: 1_000 })
  expect(snap.context.datos).not.toBeNull()

  actor.stop()
})

test('una maquina con estado final entrega su output', async () => {
  const salida = await toPromise(createActor(maquinaTarea).start())
  expect(salida.recibo).toMatch(/^R-/)
})
