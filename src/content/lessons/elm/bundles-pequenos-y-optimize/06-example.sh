# Un umbral explicito convierte el tamano en una condicion verificable
BYTES=$(gzip -9 -c elm.min.js | wc -c)
echo "Comprimido: $BYTES bytes"
test "$BYTES" -lt 60000 || echo "Aviso: el paquete supera el umbral acordado"
