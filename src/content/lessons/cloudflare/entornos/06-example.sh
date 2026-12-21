# Este secreto solo existe en el Worker de produccion
wrangler secret put DB_URL --env production

# Y este, solo en el de staging: valores distintos, almacenes distintos
wrangler secret put DB_URL --env staging
