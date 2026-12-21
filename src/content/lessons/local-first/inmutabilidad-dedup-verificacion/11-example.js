// Las tres propiedades salen de la misma comprobacion, escrita una vez
const n1 = await guardar(almacen, bytesA);
const n2 = await guardar(almacen, bytesA);   // dedup: mismo nombre, una copia
const n3 = await guardar(almacen, bytesB);   // inmutabilidad: otro nombre
await leer(almacen, n1);                     // verificacion: recalcular y comparar
console.log(n1 === n2, n1 !== n3);           // true true
