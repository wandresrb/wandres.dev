# aplica el esquema a la base local de desarrollo
wrangler d1 execute mi-app --local --file=./schema.sql

# aplica el mismo esquema a la base remota real
wrangler d1 execute mi-app --remote --file=./schema.sql
