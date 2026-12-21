// Las tres propiedades como comprobacion ejecutable sobre cualquier candidato
function verificar(join, iguales, muestras) {
  const fallos = [];
  for (const a of muestras) {
    if (!iguales(join(a, a), a)) fallos.push("idempotencia");
    for (const b of muestras) {
      if (!iguales(join(a, b), join(b, a))) fallos.push("conmutatividad");
      for (const c of muestras) {
        const izq = join(join(a, b), c);
        const der = join(a, join(b, c));
        if (!iguales(izq, der)) fallos.push("asociatividad");
      }
    }
  }
  return [...new Set(fallos)];
}
