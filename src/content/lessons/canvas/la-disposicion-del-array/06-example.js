// Rapido: filas contiguas
for (let y = 0; y < alto; y++)
  for (let x = 0; x < ancho; x++) { const i = (y * ancho + x) * 4; /* ... */ }

// Lento: saltos de ancho*4 bytes en cada paso
for (let x = 0; x < ancho; x++)
  for (let y = 0; y < alto; y++) { const i = (y * ancho + x) * 4; /* ... */ }
