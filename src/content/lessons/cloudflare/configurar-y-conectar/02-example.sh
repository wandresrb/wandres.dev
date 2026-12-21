# Postgres: postgres://USUARIO:CLAVE@MAQUINA:PUERTO/BASE
npx wrangler hyperdrive create mi-postgres \
  --connection-string="postgres://usuario:clave@db.ejemplo.com:5432/produccion"

# MySQL: mysql://USUARIO:CLAVE@MAQUINA:PUERTO/BASE
npx wrangler hyperdrive create mi-mysql \
  --connection-string="mysql://usuario:clave@db.ejemplo.com:3306/produccion"
