// La base es una capacidad que llega, no un requisito de arranque
export const baseLista = (async () => {
  await primerPintadoHecho;                 // nunca en el camino critico
  const { abrir } = await import("./db-worker-cliente.js");
  return abrir();                           // el peso viaja aqui, no antes
})();
