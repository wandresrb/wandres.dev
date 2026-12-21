const [t, setT] = createSignal(0);
const par = createMemo(() => t() % 2 === 0);
// setT(2): t marca a par -> par recomputa (true)  -> igual al previo -> NO notifica
// setT(3): t marca a par -> par recomputa (false) -> cambió        -> notifica
