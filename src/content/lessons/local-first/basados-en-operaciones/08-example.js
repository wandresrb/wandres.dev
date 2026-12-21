// Tres estructuras que no existian en la familia basada en estado
const colaSalida  = [];          // durable: operaciones emitidas sin confirmar
const yaAplicadas = new Set();   // crece con la actividad, poda con corte causal
const buferCausal = new Map();   // operaciones retenidas por dependencias ausentes

function recibir(op) {
  if (yaAplicadas.has(op.id)) return;
  if (!dependenciasCubiertas(op)) { buferCausal.set(op.id, op); return; }
  estado = efectuar(estado, op);
  yaAplicadas.add(op.id);
  desbloquearDependientes(); // puede liberar en cascada
}
