// Autoritativo: el cliente propone, el servidor dispone
const veredicto = await servidor.ejecutar("transferir", { de, a, importe });
if (veredicto.rechazada) local.revertirYNotificar(veredicto.motivo);

// Sin arbitro: no hay veredicto posible, solo fusion
estadoLocal = fusionar(estadoLocal, estadoRemoto); // definida para todo par
// No existe un lugar donde escribir "saldo insuficiente": nadie tiene los dos saldos a la vez
