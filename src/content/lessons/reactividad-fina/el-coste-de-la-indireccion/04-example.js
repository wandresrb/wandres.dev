// Lento: cien mil trampas
efecto(() => {
  let suma = 0;
  for (const p of estado.puntos) suma += p.x;
  usar(suma);
});

// Rapido: una lectura reactiva y luego trabajo crudo
efecto(() => {
  const puntos = crudo(estado.puntos);   // depende de estado.puntos
  let suma = 0;
  for (const p of puntos) suma += p.x;    // sin trampas
  usar(suma);
});
