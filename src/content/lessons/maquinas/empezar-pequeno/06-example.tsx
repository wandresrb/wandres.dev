// La misma maquina, cableada a React sin ninguna dependencia.
function useCarga() {
  const [estado, enviar] = useReducer(transitar, 'inactivo')
  return { estado, enviar }  // enviar('PEDIR'), enviar('OK')...
}
