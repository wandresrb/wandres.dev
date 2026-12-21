export function trocear(texto: string, tam = 900, solape = 150): string[] {
  const parrafos = texto.split(/\n{2,}/);   // las fronteras que el autor ya puso
  const trozos: string[] = [];
  let actual = "";
  for (const p of parrafos) {
    if (actual.length + p.length > tam && actual.length > 0) {
      trozos.push(actual.trim());
      actual = actual.slice(-solape);       // arrastra la cola como solape
    }
    actual += p + "\n\n";
  }
  if (actual.trim()) trozos.push(actual.trim());
  return trozos;
}
