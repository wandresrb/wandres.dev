# 1. La variante se sirve y no se comprime en ejecucion.
#    Compara el tamano con el del fichero .br del build: deben coincidir.
curl -s -H 'Accept-Encoding: br' https://ejemplo.com/app.a1b2c3.js | wc -c
wc -c < dist/app.a1b2c3.js.br

# 2. Un cliente sin Brotli recibe gzip y no un error.
curl -sI -H 'Accept-Encoding: gzip' https://ejemplo.com/app.a1b2c3.js | grep -i content-encoding

# 3. Vary esta presente en todas las variantes.
curl -sI -H 'Accept-Encoding: identity' https://ejemplo.com/app.a1b2c3.js | grep -i '^vary'
