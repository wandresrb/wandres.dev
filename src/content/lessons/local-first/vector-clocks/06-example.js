const IGUAL = "igual", ANTES = "antes", DESPUES = "despues", CONCURRENTE = "concurrente";

function comparar(a, b) {
  let menorEnAlguna = false;
  let mayorEnAlguna = false;

  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[id] ?? 0; // ausente significa cero, no desconocido
    const y = b[id] ?? 0;
    if (x < y) menorEnAlguna = true;
    if (x > y) mayorEnAlguna = true;
    if (menorEnAlguna && mayorEnAlguna) return CONCURRENTE; // salida temprana
  }

  if (menorEnAlguna) return ANTES;
  if (mayorEnAlguna) return DESPUES;
  return IGUAL;
}
