// Sin estado: misma entrada, misma salida, para siempre.
function doble(x: number): number {
  return x * 2;
}
doble(21); // 42, hoy y dentro de un año

// Con estado: la salida depende de algo que no está en los argumentos.
let total = 0;
function acumular(x: number): number {
  total += x;      // muta memoria que sobrevive a la llamada
  return total;    // 5, luego 12, luego 20... misma llamada, otro valor
}
