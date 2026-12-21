// Un registro de ultimo escritor completo cabe en ocho lineas
function fusionar(a, b) {
  if (a.ts !== b.ts) return a.ts > b.ts ? a : b;
  return a.replica > b.replica ? a : b; // desempate determinista obligatorio
}

const local  = { valor: "Informe trimestral", ts: 1772000000123, replica: "n7" };
const remoto = { valor: "Informe Q1 revisado", ts: 1772000000119, replica: "a2" };

fusionar(local, remoto); // -> el de n7, por cuatro milisegundos de reloj
