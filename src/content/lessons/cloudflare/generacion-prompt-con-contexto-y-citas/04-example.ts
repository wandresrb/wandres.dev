const PRESUPUESTO = 6000;                       // caracteres reservados a las fuentes
const usados: typeof chunks = [];
let total = 0;
for (const c of chunks) {                       // ya vienen ordenados por relevancia
  if (total + c.texto.length > PRESUPUESTO) break;
  usados.push(c);
  total += c.texto.length;
}
// el mejor al principio, el segundo al final: los extremos se leen mejor
const colocados = [usados[0], ...usados.slice(2), usados[1]].filter(Boolean);
