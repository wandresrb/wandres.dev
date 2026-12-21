const informe = createMemo(() => resumir(filas())); // caro, una sola vez

const total = createMemo(() => informe().total);
const media = createMemo(() => informe().suma / informe().n);
// total y media reúsan el MISMO informe cacheado; no lo recalculan.
