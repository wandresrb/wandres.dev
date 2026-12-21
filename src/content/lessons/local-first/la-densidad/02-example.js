// Cuantas subdivisiones aguanta un flotante antes de colapsar
let bajo = 0;
let alto = 1;
let pasos = 0;

while (true) {
  const medio = (bajo + alto) / 2;
  if (medio === bajo || medio === alto) break; // ya no hay nada en medio
  alto = medio; // insertamos siempre justo detras del anterior
  pasos++;
}

console.log(pasos); // del orden de 52: menos de una frase escrita del tiron
