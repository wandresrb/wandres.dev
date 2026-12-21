// La forma del microstep, tal y como la fija el apendice normativo.
function microstep(transiciones: Transicion[]): void {
  exitStates(transiciones)              // fase 1: acciones de salida
  executeTransitionContent(transiciones) // fase 2: acciones de la transicion
  enterStates(transiciones)             // fase 3: acciones de entrada
}
