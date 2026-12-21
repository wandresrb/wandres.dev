// el orden exit -> transicion -> entry es observable en la consola
states: {
  a: {
    exit: () => console.log('1 exit de a'),
    on: { IR: { target: 'b', actions: () => console.log('2 action de transicion') } },
  },
  b: { entry: () => console.log('3 entry de b') },
}
// enviar IR estando en a imprime, en este orden exacto: 1, 2, 3
