// Cachear datos en memoria con un tiempo de vida
const cache = new Map<string, { valor: unknown; hasta: number }>();

async function cachear(clave: string, ttl: number, cargar: () => Promise<unknown>) {
  const hit = cache.get(clave);
  if (hit && hit.hasta > Date.now()) return hit.valor;
  const valor = await cargar();
  cache.set(clave, { valor, hasta: Date.now() + ttl });
  return valor;
}
