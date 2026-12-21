// No conmuta: el resultado depende de quien llegue el ultimo.
estado.contador = nuevoValor;

// Conmuta: cada replica solo toca su propia casilla y el valor es la suma.
estado.aportaciones[miReplica] += delta;
const valor = Object.values(estado.aportaciones).reduce((a, b) => a + b, 0);

// Fusion como supremo casilla a casilla, con maximo en cada una.
function fusionar(a, b) {
  const claves = new Set([...Object.keys(a), ...Object.keys(b)]);
  return Object.fromEntries(
    [...claves].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)])
  );
}
