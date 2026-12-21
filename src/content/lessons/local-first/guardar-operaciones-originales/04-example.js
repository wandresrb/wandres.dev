// Un evento: la operacion original mas su contexto causal
const evento = {
  id: { agente: "a7", seq: 412 },        // identidad del evento, no del caracter
  padres: [{ agente: "b1", seq: 88 }],   // que habia visto el autor al emitirlo
  op: { tipo: "ins", pos: 3, texto: "i" }, // indice, como en transformacion operacional
};

// El grafo completo es una lista solo-anadir de eventos como el anterior
const grafo = [];
function registrar(ev) {
  if (grafo.some((e) => mismoId(e.id, ev.id))) return; // idempotente
  grafo.push(ev);                                       // nunca se modifica lo ya escrito
}
