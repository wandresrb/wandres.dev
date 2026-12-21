import type { Loader } from 'astro/loaders';

export function apiLoader(url: string): Loader {
  return {
    name: 'api-loader',
    load: async ({ store, parseData, generateDigest, logger }) => {
      logger.info(`Cargando desde ${url}`);
      const res = await fetch(url);
      const items = await res.json();

      store.clear();
      for (const item of items) {
        const data = await parseData({ id: item.id, data: item });
        const digest = generateDigest(data);
        store.set({ id: item.id, data, digest });
      }
    },
  };
}
