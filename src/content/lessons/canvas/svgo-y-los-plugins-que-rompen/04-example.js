// Comprobacion minima en el build
function verificar(original, optimizado, nombre) {
  if (!/viewBox=/.test(optimizado)) {
    throw new Error(`${nombre}: se ha perdido el viewBox`);
  }
  const idsOrig = [...original.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  const idsOpt  = [...optimizado.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  if (idsOrig.length !== idsOpt.length) {
    console.warn(`${nombre}: identificadores ${idsOrig.length} -> ${idsOpt.length}`);
  }
}
