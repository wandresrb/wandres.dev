// NO: computed para derivar
createComputed(() => setDoble(n() * 2));

// SI: un memo, cacheado y sin signal espejo
const doble = createMemo(() => n() * 2);
