import type { AstroIntegration } from 'astro';

const saludo: AstroIntegration = {
  name: 'saludo',
  hooks: {
    'astro:config:setup': ({ logger }) => {
      logger.info('enganchada al ciclo de vida de Astro');
    },
  },
};

export default saludo;
