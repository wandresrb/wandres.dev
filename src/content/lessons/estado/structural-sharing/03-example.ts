const v0: Nodo = {
  valor: 0,
  hijos: {
    a: { valor: 1, hijos: {} },
    b: { valor: 2, hijos: { c: { valor: 3, hijos: {} } } },
  },
};

const v1 = set(v0, ["b", "c"], 99);
v1 === v0;                 // false -> raiz nueva
v1.hijos.a === v0.hijos.a; // true  -> la rama 'a' se COMPARTE
v1.hijos.b === v0.hijos.b; // false -> 'b' esta en el camino, se copio
