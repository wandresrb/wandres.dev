# JSON crudo, una linea por evento, apto para procesar
wrangler tail --format json

# Encadenado con jq: extrae solo la URL de los eventos con error
wrangler tail --format json --status error \
  | jq -r 'select(.outcome=="exception") | .event.request.url'
