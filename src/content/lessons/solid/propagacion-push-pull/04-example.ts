function lookUpstream(node: Computation<any>) {
  node.state = 0;                              // optimista: me declaro limpio
  for (const source of node.sources ?? []) {
    const s = source as Memo<any>;
    if (s.sources) {                           // la fuente es una computacion
      if (s.state === 1) runUpdate(s);         // STALE arriba: actualízala ya
      else if (s.state === 2) lookUpstream(s); // PENDING arriba: sigue subiendo
    }
  }
}
