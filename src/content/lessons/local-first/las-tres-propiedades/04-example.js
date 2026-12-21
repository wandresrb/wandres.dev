// Contador ingenuo: la mezcla suma y por tanto duplica en cada reenvio
const joinMal = (a, b) => a + b;             // joinMal(5, 5) = 10

// Contador correcto: un subtotal por replica y maximo componente a componente
const joinBien = (a, b) => {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = Math.max(a[k] ?? 0, v);
  return r;
};

const total = (s) => Object.values(s).reduce((x, y) => x + y, 0);
// joinBien es idempotente, conmutativa y asociativa: reenviar sale gratis
