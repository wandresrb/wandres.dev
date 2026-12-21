# una consulta suelta contra la base local
wrangler d1 execute mi-app --local --command "SELECT count(*) AS total FROM usuarios"

# ejecutar un archivo entero de SQL contra la base local
wrangler d1 execute mi-app --local --file=./schema.sql

# la misma consulta, pero contra la base remota real
wrangler d1 execute mi-app --remote --command "SELECT count(*) AS total FROM usuarios"
