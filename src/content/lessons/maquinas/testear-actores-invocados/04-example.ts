const conDoble = perfil.provide({
  actors: { cargarUsuario: fromPromise(async () => ({ id: '7', nombre: 'Ana' })) },
})
