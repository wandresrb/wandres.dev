# stream de logs de produccion en vivo
wrangler tail

# solo peticiones con error, en JSON para procesarlas
wrangler tail --status error --format json

# acotar por metodo y por un texto concreto en el log
wrangler tail --method POST --search "timeout"
