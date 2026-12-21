// forma simplificada de la maquina de una capa desplegable
const maquina = createMachine({
  initialState: () => 'cerrado',
  states: {
    cerrado: {
      on: { ABRIR: { target: 'abierto', actions: ['invocarAlAbrir'] } },
    },
    abierto: {
      effects: ['atraparFoco', 'cerrarAlPulsarFuera', 'colocarCapaFlotante'],
      on: {
        CERRAR: { target: 'cerrado', actions: ['devolverFocoAlDisparador'] },
        SIGUIENTE: { actions: ['moverResaltado'] },            // transicion interna, no sale del estado
      },
    },
  },
})
