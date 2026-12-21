// la misma interfaz Store, ahora sobre Redis en un servidor Node
import { createClient } from 'redis';
const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();

export function storeDesde(): Store {
  return {
    get: (clave) => redis.get(clave),
    set: async (clave, valor) => { await redis.set(clave, valor); },
  };
}
