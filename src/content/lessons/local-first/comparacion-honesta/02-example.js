// Ingenuo: una estructura por caracter, identidad completa en cada uno
const ingenuo = [
  { id: "r1.1", valor: "h", muerto: false },
  { id: "r1.2", valor: "o", muerto: false },
  { id: "r1.3", valor: "l", muerto: false },
];

// Compactado: las inserciones contiguas de una replica son un solo tramo
const compactado = [
  { replicaBase: "r1", contadorBase: 1, texto: "hola mundo", muertos: [] },
];
// Escribir de izquierda a derecha, que es como escribe la gente,
// produce tramos largos y el coste por caracter tiende a desaparecer
