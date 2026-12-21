# 1. Ver la cabecera efectiva tal como sale del servidor.
curl -sI https://ejemplo.com/assets/app.a1b2c3.js | grep -i -E 'cache-control|etag|age|vary'

# 2. Comprobar que la revalidacion devuelve 304.
ETAG=$(curl -sI https://ejemplo.com/assets/app.a1b2c3.js | grep -i '^etag' | cut -d' ' -f2 | tr -d '\r')
curl -sI -H "If-None-Match: $ETAG" https://ejemplo.com/assets/app.a1b2c3.js | head -1

# 3. Comprobar que el borde esta sirviendo desde su cache.
curl -sI https://ejemplo.com/ | grep -i -E '^age|^x-cache'
