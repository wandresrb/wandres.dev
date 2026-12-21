# Comprobar que la validacion produce 304.
URL=https://ejemplo.com/estilos.css
ETAG=$(curl -sI "$URL" | grep -i '^etag:' | sed 's/^[^:]*: *//' | tr -d '\r')
echo "ETag recibido: $ETAG"
curl -sI -H "If-None-Match: $ETAG" "$URL" | head -1
# Se espera: HTTP/2 304
