import { build } from 'astro';

// en un test: construye un proyecto de prueba que usa la integracion
await build({ root: new URL('./fixtures/basico', import.meta.url) });
// luego afirma sobre los ficheros y rutas generados en dist
