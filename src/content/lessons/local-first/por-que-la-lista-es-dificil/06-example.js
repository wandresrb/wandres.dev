// Clave de orden numerica: dos reordenaciones concurrentes se destrozan
const inicial = [
  { id: "a", orden: 1 },
  { id: "b", orden: 2 },
  { id: "c", orden: 3 },
];

// La replica 1 sube c al principio y reescribe los tres campos
const r1 = [{ id: "c", orden: 1 }, { id: "a", orden: 2 }, { id: "b", orden: 3 }];
// La replica 2 sube b al principio y reescribe los tres campos
const r2 = [{ id: "b", orden: 1 }, { id: "c", orden: 2 }, { id: "a", orden: 3 }];

// Fusion por ultimo escritor campo a campo: ordenes 1, 1 y 2, con empate
// El resultado no es ninguna de las dos reordenaciones que alguien pidio
