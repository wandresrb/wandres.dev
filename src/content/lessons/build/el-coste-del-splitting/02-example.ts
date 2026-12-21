// Anti-patron: cascada. B no se descubre hasta ejecutar A.
const a = await import("./a.ts");
const b = await a.cargarB();

// Mejor: pedir en paralelo lo que ya se sabe necesario
const [a2, b2] = await Promise.all([
  import("./a.ts"),
  import("./b.ts"),
]);
