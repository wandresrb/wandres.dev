const guardado = localStorage.getItem('alta')
const actor = createActor(alta, {
  snapshot: guardado ? sanear(JSON.parse(guardado)) : undefined,
})
actor.subscribe(() => {
  localStorage.setItem('alta', JSON.stringify(actor.getPersistedSnapshot()))
})
actor.start()
