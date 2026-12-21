// d esta PENDING. Al procesarlo, lookUpstream resuelve sus fuentes primero:
function resolverD(d: Memo<any>) {
  for (const fuente of d.sources!) {          // b y c
    if (fuente.state === 1) runUpdate(fuente); // recomputa la que este STALE
    else if (fuente.state === 2) lookUpstream(fuente);
  }
  // Solo despues de que b Y c esten al dia, d decide si recomputa.
  if (d.state === 1) runUpdate(d);             // recomputa una sola vez, con ambas frescas
}
