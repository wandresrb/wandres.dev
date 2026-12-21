const snapshot = actor.getSnapshot()
snapshot.value                          // { conectado: 'sincronizando' }
snapshot.matches('conectado')           // true para cualquier subestado
snapshot.matches({ conectado: 'sincronizando' })  // true solo en ese
snapshot.matches('desconectado')        // false
