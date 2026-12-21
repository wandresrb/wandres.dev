Astro.cookies.set('tema', 'oscuro', { path: '/', maxAge: 60 * 60 * 24 * 365 });
Astro.cookies.set('prefs', { idioma: 'es', compacto: true }, { path: '/' });
Astro.cookies.delete('tema', { path: '/' });
