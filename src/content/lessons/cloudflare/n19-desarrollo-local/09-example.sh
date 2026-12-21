# aplica el esquema y luego los datos de prueba a la base local
wrangler d1 execute mi-app --local --file=./schema.sql
wrangler d1 execute mi-app --local --file=./seed.sql
