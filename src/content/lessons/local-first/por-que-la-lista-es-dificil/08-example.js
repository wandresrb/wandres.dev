// La lista como conjunto de pares: fusionar vuelve a ser unir
const replicaA = new Map([["0.25", "hola"], ["0.75", "mundo"]]);
const replicaB = new Map([["0.25", "hola"], ["0.50", "cruel"]]);

const fusion = new Map([...replicaA, ...replicaB]); // union, sin decidir nada
const texto = [...fusion.entries()]
  .sort((x, y) => (x[0] < y[0] ? -1 : 1))
  .map(([, valor]) => valor); // ["hola", "cruel", "mundo"]
