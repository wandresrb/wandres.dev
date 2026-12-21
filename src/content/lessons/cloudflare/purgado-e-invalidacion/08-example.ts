const version = env.DEPLOY_ID; // o el hash del contenido, o una marca de tiempo
const clave = new Request(`https://cache.interno/v/${version}/articulos`, request);

const acierto = await cache.match(clave);
if (acierto) return acierto;
