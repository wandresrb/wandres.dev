function markObservers(node: SignalState<any>) {
  for (const o of node.observers ?? []) {
    if (o.state === 0) {                       // solo si estaba limpio
      o.pure ? Updates!.push(o) : Effects!.push(o);
      if ((o as Memo<any>).observers) markDownstream(o as Memo<any>);
    }
    o.state = 1;                               // observador directo -> STALE
  }
}

function markDownstream(node: Memo<any>) {
  for (const o of node.observers!) {
    if (o.state === 0) {                       // aun limpio
      o.state = 2;                             // indirecto -> PENDING
      o.pure ? Updates!.push(o) : Effects!.push(o);
      (o as Memo<any>).observers && markDownstream(o as Memo<any>);
    }
  }
}
