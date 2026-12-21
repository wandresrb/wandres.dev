// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  scopedStyleStrategy: 'where', // por defecto 'attribute'; alternativa 'class'
});
