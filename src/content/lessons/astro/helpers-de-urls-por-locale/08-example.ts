import { getPathByLocale, getLocaleByPath } from 'astro:i18n';

// con locales: [{ path: 'espanol', codes: ['es', 'es-ES'] }, 'en']
getPathByLocale('es');        // 'espanol'
getPathByLocale('es-ES');     // 'espanol' (ambos codes apuntan al mismo path)
getLocaleByPath('espanol');   // 'es' (el primer code asociado)
