function guionesQueCierran(perimetro, guionDeseado) {
  const par = guionDeseado * 2;              // guion + hueco
  const n = Math.max(1, Math.round(perimetro / par));
  const real = perimetro / n / 2;
  return [real, real];
}
