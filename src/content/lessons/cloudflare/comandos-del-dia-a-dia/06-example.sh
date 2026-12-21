# D1: crear la base, versionar y aplicar migraciones, ejecutar SQL
wrangler d1 create app
wrangler d1 migrations create app crear_tabla_users
wrangler d1 migrations apply app --remote
wrangler d1 execute app --remote --command "SELECT count(*) FROM users;"

# KV: crear un namespace, escribir, leer y listar claves
wrangler kv namespace create CACHE
wrangler kv key put --binding CACHE saludo "hola" --remote
wrangler kv key list --binding CACHE --remote

# R2: crear un bucket, subir y recuperar un objeto
wrangler r2 bucket create uploads
wrangler r2 object put uploads/logo.png --file ./logo.png
wrangler r2 object get uploads/logo.png --file ./copia.png
