// esto:
cargando: {
  invoke: { id: 'carga', src: 'cargarUsuario', onDone: 'exito' }
}
// es equivalente, en esencia, a esto:
cargando: {
  invoke: { id: 'carga', src: 'cargarUsuario' },
  on: { 'xstate.done.actor.carga': 'exito' }
}
