const actor = createActor(cargarUsuario, { input: { id: 42 } })

actor.subscribe((snap) => {
  if (snap.status === "active") console.log("cargando...")
  if (snap.status === "done") console.log("listo:", snap.output)
  if (snap.status === "error") console.log("fallo:", snap.error)
})

actor.start()   // dispara la promesa; las snapshots van llegando solas
