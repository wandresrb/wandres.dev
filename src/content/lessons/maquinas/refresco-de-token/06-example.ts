const canal = new BroadcastChannel('auth')

canal.onmessage = (e) => {
  if (e.data.tipo === 'sesion') actorAuth.send({ type: 'SESION_EXTERNA', sesion: e.data.sesion })
  if (e.data.tipo === 'fin') actorAuth.send({ type: 'SALIR' })
}

// Solo el titular del cerrojo entra en el estado de refresco.
async function renovarConExclusion() {
  return navigator.locks.request('auth-refresco', async () => {
    const sesion = await renovar()
    canal.postMessage({ tipo: 'sesion', sesion })
    return sesion
  })
}
