# Que IP publica el hostname
dig +short app.ejemplo.com
# 104.16.x.x  -> rango de Cloudflare: esta proxied (nube naranja)
# 203.0.113.5 -> IP de tu servidor: esta en DNS-only (nube gris)
