// para un test: misma maquina, otro COMO
const maquinaBajoTest = maquina.provide({
  actors: {
    cargarDatos: fromPromise(async () => 'datos de prueba'),  // no toca la red
  },
  actions: {
    notifica: () => {},   // efecto silenciado
  },
})
