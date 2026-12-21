// El mismo estado, dos preguntas distintas, dos respuestas contradictorias.
const nodos = ["X", "Y", "informe.pdf", "logo.svg"];
const fusion = { X: "Y", Y: "X", "informe.pdf": "X", "logo.svg": "Y" };

nodos.every((n) => fusion[n] !== undefined); // true: todos tienen padre
nodos.every((n) => alcanzaLaRaiz(fusion, n)); // false: ninguno llega a la raiz
