// Maximo sobre enteros y union de conjuntos son semirreticulos.
const fusionarMax = (a, b) => Math.max(a, b);
const fusionarUnion = (a, b) => new Set([...a, ...b]);

// Conmutativa, asociativa e idempotente: el orden de llegada deja de importar.
fusionarMax(fusionarMax(3, 7), 5) === fusionarMax(3, fusionarMax(7, 5)); // true
fusionarUnion(a, a); // igual a a

// La asignacion no lo es, y por eso diverge:
const asignar = (a, b) => b; // no conmutativa: asignar(x,y) distinto de asignar(y,x)
