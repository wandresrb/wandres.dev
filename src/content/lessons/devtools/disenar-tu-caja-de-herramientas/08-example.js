// Patron de salida: titular, aviso si procede, tabla recortada
const filas = [];  // ... lo que sea que hayas calculado
const total = filas.reduce((s, f) => s + f.bytes, 0);
console.log(`%c${filas.length} elementos%c, ${(total / 1024).toFixed(1)} kB en total`,
  'background:#89b4fa;color:#11111b;padding:1px 6px;border-radius:3px', '');
if (filas.some(f => f.bytes > 500000)) console.warn('hay elementos por encima de 500 kB');
console.table(filas.slice(0, 20));
if (filas.length > 20) console.log(`... y ${filas.length - 20} mas`);
