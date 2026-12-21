actor.getSnapshot().value
// { edicion: 'inactivo', guardado: 'limpio', conexion: 'online' }

actor.send({ type: 'ESCRIBIR' })
actor.getSnapshot().value
// { edicion: 'escribiendo', guardado: 'sucio', conexion: 'online' }
