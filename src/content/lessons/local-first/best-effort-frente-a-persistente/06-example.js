const [protegido, { usage, quota }] = await Promise.all([
  navigator.storage.persisted(),   // permanencia: me pueden borrar?
  navigator.storage.estimate(),    // tamano: me queda sitio?
]);

// Cuatro estados posibles, y ninguno implica al otro
console.log({ protegido, ocupacion: usage / quota });
