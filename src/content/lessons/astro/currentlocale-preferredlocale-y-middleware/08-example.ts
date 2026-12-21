// src/middleware.ts
import { sequence } from 'astro:middleware';
import { middleware } from 'astro:i18n';

export const onRequest = sequence(
  middleware({
    prefixDefaultLocale: true,
    redirectToDefaultLocale: false,
  }),
);
