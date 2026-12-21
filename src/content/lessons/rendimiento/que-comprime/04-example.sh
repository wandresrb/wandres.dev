# Comparar tamano sin comprimir y con cada codificacion.
URL=https://ejemplo.com/api/productos

echo "sin comprimir:"
curl -s -H 'Accept-Encoding: identity' "$URL" | wc -c

echo "gzip:"
curl -s -H 'Accept-Encoding: gzip' --compressed-no-var "$URL" --output - | wc -c

# Ver que codificacion aplica el servidor por defecto.
curl -sI -H 'Accept-Encoding: gzip, br, zstd' "$URL" | grep -i content-encoding
