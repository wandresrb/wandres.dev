// Reagrupar un array de nodos en tramos: misma replica, contadores consecutivos,
// y cada nodo colgando del inmediatamente anterior
const tramos = [];
for (const n of nodos) {
  const u = tramos[tramos.length - 1];
  const continua = u
    && u.replica === n.id.replica
    && u.contador + u.valor.length === n.id.contador
    && n.padre.replica === u.replica
    && n.padre.contador === n.id.contador - 1;
  if (continua) u.valor += n.valor;
  else tramos.push({ contador: n.id.contador, replica: n.id.replica, padre: n.padre, valor: n.valor });
}
