// astro.config.mjs
import { defineConfig } from 'astro/config';
import {
  transformerNotationHighlight,
  transformerNotationFocus,
  transformerNotationDiff,
  transformerNotationWordHighlight,
} from '@shikijs/transformers';

export default defineConfig({
  markdown: {
    shikiConfig: {
      transformers: [
        transformerNotationHighlight(),
        transformerNotationFocus(),
        transformerNotationDiff(),
        transformerNotationWordHighlight(),
      ],
    },
  },
});
