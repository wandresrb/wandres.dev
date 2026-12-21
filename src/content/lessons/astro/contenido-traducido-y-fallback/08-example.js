// astro.config.mjs
i18n: {
  locales: ['es', 'en', 'fr'],
  defaultLocale: 'es',
  fallback: {
    fr: 'en',
    en: 'es',
  },
  routing: {
    prefixDefaultLocale: false,
    fallbackType: 'redirect',
  },
},
