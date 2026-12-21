# Version negociada por ALPN sobre TLS.
curl -sI --http2 https://ejemplo.com | head -1

# Forzar HTTP/3. Requiere un curl compilado con soporte.
curl -sI --http3 https://ejemplo.com | head -1

# Ver el anuncio de servicio alternativo.
curl -sI https://ejemplo.com | grep -i '^alt-svc'

# Comprobar si hay registro DNS de tipo HTTPS.
dig +short ejemplo.com type65
