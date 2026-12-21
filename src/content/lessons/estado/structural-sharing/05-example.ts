const xs = [{ id: 1 }, { id: 2 }, { id: 3 }];
const ys = xs.map((x) => (x.id === 2 ? { ...x, marcado: true } : x));
ys === xs;         // false -> array nuevo
ys[0] === xs[0];   // true  -> el elemento 0 no cambio, se comparte
ys[1] === xs[1];   // false -> el elemento 1 se reemplazo
