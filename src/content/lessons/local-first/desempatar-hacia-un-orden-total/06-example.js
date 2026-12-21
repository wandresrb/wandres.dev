// Lo que NO puede entrar en un desempate
const criteriosProhibidos = [
  "la hora del reloj de pared, que difiere entre dispositivos",
  "el estado actual del documento, que difiere segun lo recibido",
  "cuantas escrituras lleva cada replica, que cambia con el tiempo",
  "el orden de llegada, que depende de la red de cada uno",
];
// Todos parecen razonables y todos producen resultados distintos
// en dos replicas que han visto exactamente lo mismo.
