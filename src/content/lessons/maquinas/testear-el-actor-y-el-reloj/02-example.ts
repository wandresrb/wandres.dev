import { createActor } from 'xstate'
import { sesion } from './sesion'

test('un login correcto deja al usuario autenticado', () => {
  const actor = createActor(sesion).start()

  actor.send({ type: 'ENTRAR', usuario: 'ana', clave: 'secreta' })

  expect(actor.getSnapshot().matches('verificando')).toBe(true)
  expect(actor.getSnapshot().context.usuario).toBe('ana')

  actor.stop()
})
