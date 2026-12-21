// Tres desenlaces, no dos: la concurrencia es el tercero
function comparar(v1, v2) {
  const claves = new Set([...Object.keys(v1), ...Object.keys(v2)]);
  let algunoMayor = false;
  let algunoMenor = false;

  for (const k of claves) {
    const a = v1[k] ?? 0;
    const b = v2[k] ?? 0;
    if (a > b) algunoMayor = true;
    if (a < b) algunoMenor = true;
  }

  if (algunoMayor && algunoMenor) return "concurrentes"; // ninguno vio al otro
  if (algunoMayor) return "v1 sucede despues";
  if (algunoMenor) return "v2 sucede despues";
  return "identicos";
}
