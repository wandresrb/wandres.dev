// src/lib/storage.ts  ->  la unica puerta al almacenamiento del proveedor
export interface Store {
  get(clave: string): Promise<string | null>;
  set(clave: string, valor: string): Promise<void>;
}

// implementacion respaldada por un binding KV de Cloudflare
export function storeDesde(locals: App.Locals): Store {
  const kv = locals.runtime.env.MI_KV;
  return {
    get: (clave) => kv.get(clave),
    set: (clave, valor) => kv.put(clave, valor),
  };
}
