# crear una configuracion con una ventana de cache mas corta
npx wrangler hyperdrive create catalogo \
  --connection-string="postgres://usuario:clave@host:5432/midb" \
  --max-age=30

# o desactivar la cache por completo en esta configuracion
npx wrangler hyperdrive create sesiones \
  --connection-string="postgres://usuario:clave@host:5432/midb" \
  --caching-disabled
