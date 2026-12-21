// src/mi-driver.ts
import type { SessionDriver } from 'astro';
import { LRUCache } from 'lru-cache';

export default function (config: { max?: number }): SessionDriver {
  const cache = new LRUCache<string, any>({ max: config.max ?? 500 });
  return {
    setItem: async (clave, valor) => { cache.set(clave, valor); },
    getItem: async (clave) => cache.get(clave),
    removeItem: async (clave) => { cache.delete(clave); },
  };
}
