# El build incrusta las publicas: el CI necesita PUBLIC_*
PUBLIC_API_URL=https://api.produccion.com astro build

# El servidor en produccion inyecta los secretos en su propio entorno
API_SECRET=... node ./dist/server/entry.mjs
