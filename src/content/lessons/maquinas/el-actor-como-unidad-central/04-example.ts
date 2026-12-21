const actor = createActor(semaforo)

actor.subscribe((snapshot) => {          // observar: reacciona a cada cambio
  console.log("estado actual:", snapshot.value)
})

actor.start()                            // arrancar: ahora esta vivo y escucha
actor.send({ type: "CAMBIAR" })          // enviar: depositas un evento en su buzon
const snap = actor.getSnapshot()         // leer: consultas su estado sin tocarlo
actor.stop()                             // detener: cierra su ciclo de vida
