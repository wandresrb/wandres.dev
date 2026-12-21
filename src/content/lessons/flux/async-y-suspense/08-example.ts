const guardandoAtom = atom(false)

const guardarUsuarioAtom = atom(null, async (get, set, datos: Datos) => {
  set(guardandoAtom, true)
  try {
    const res = await fetch('/api/usuarios', { method: 'POST', body: JSON.stringify(datos) })
    set(usuarioIdAtom, (await res.json()).id)   // dispara la recarga del grafo
  } finally {
    set(guardandoAtom, false)
  }
})
