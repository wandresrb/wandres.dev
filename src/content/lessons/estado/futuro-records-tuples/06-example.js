// Propuesta sucesora: Composites (sin sintaxis nueva, sin tocar ===)
const a = Composite({ x: 1, y: 2 });
const b = Composite({ x: 1, y: 2 });

a === b;                 // false: identidad de referencia, como siempre
Composite.equal(a, b);   // true:  igualdad estructural explicita, por valor
