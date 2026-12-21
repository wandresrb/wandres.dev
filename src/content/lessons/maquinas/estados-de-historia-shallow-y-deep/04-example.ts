import { createActor } from 'xstate'

const actor = createActor(editor).start()
actor.send({ type: 'PREVISUALIZAR' })
actor.send({ type: 'BLOQUEAR' })

const snap = actor.getSnapshot()
snap.value          // 'bloqueado'
snap.historyValue   // registro con la configuracion memorizada de trabajando

const guardado = actor.getPersistedSnapshot()
// guardado viaja a localStorage o al servidor con la historia dentro
