// Comparacion profunda: O(n) en cada escritura, se descarte o no el valor
const [doc, setDoc] = createSignal(inicial, {
  equals: (a, b) => JSON.stringify(a) === JSON.stringify(b), // caro y fragil
});

// Preferible: compara una version o un hash en tiempo constante
const [doc2, setDoc2] = createSignal(inicial, {
  equals: (a, b) => a.rev === b.rev,
});
