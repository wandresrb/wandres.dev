// font-provider.ts
import type { FontProvider } from 'astro';

export function registryFontProvider(): FontProvider {
  let data: Record<string, any> = {};
  return {
    name: 'registry',
    init: async () => { data = await cargarFuentesDelRegistro(); },
    listFonts: () => Object.keys(data),
    resolveFont: ({ familyName }) => {
      const fonts = data[familyName];
      return fonts ? { fonts } : undefined;
    },
  };
}
