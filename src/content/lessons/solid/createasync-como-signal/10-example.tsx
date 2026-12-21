const total = createAsync(() => contarPendientes(), { initialValue: 0 });
// total() vale 0 desde el primer render; nunca suspende al inicio
