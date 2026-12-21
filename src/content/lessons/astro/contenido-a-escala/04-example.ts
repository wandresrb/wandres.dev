// src/loaders/cms.ts
import type { Loader } from 'astro/loaders';

export function cmsLoader(config): Loader {
  return {
    name: 'cms-loader',
    load: async ({ store, meta, parseData, generateDigest, logger }) => {
      const desde = meta.get('ultima-sync');
      const items = await fetch(config.endpoint + '?desde=' + desde)
        .then((r) => r.json());
      logger.info('recibidos ' + items.length + ' items del cms');
      for (const item of items) {
        const data = await parseData({ id: item.slug, data: item });
        store.set({ id: item.slug, data, digest: generateDigest(data) });
      }
      meta.set('ultima-sync', String(Date.now()));
    },
  };
}
