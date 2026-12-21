// Lector: convive con otros lectores
await navigator.locks.request('indice', { mode: 'shared' }, async () => {
  return await leerIndice();
});

// Escritor: no convive con nadie
await navigator.locks.request('indice', { mode: 'exclusive' }, async () => {
  await reconstruirIndice();
});

// Diagnostico, no decision
const { held, pending } = await navigator.locks.query();
console.table(held.map((l) => ({ nombre: l.name, modo: l.mode })));
