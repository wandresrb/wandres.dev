function cleanNode(node: Computation<any>) {
  while (node.sources && node.sources.length) {
    const source = node.sources.pop()!;
    const index = node.sourceSlots!.pop()!;        // donde estaba yo en source.observers
    const obs = source.observers!;
    const last = obs.pop()!;                         // saco al ultimo observer
    const lastSlot = source.observerSlots!.pop()!;
    if (index < obs.length) {                        // si yo no era el ultimo...
      obs[index] = last;                             // muevo al ultimo a mi hueco
      source.observerSlots![index] = lastSlot;
      last.sourceSlots![lastSlot] = index;           // y reparo su indice cruzado
    }
  }
}
