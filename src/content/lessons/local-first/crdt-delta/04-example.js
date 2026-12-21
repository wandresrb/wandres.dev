// Un conjunto que solo crece: el delta de un alta es un conjunto de un elemento
const mezclarConjunto = (a, b) => new Set([...a, ...b]);
const deltaAnadir = (_estado, elemento) => new Set([elemento]);

// Un registro por clave: el delta de una escritura toca una sola clave
const deltaEscribir = (estado, clave, valor, replica) => ({
  [clave]: { valor, version: (estado[clave]?.version ?? 0) + 1, replica },
});
