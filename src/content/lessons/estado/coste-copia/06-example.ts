// CORRECTO: mutacion local no observable. Construyo y luego "sello".
function rango(n: number): readonly number[] {
  const out: number[] = [];                  // nadie mas tiene esta referencia
  for (let i = 0; i < n; i++) out.push(i);    // muto mientras construyo
  return out;                                 // desde aqui se trata como inmutable
}
