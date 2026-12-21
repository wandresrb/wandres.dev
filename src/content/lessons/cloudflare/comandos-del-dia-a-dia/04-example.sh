# guarda un secreto cifrado (pide el valor de forma segura)
wrangler secret put API_TOKEN

# cargar varios de golpe desde un archivo JSON
wrangler secret bulk ./secrets.json

# listar los nombres (nunca los valores) y borrar uno
wrangler secret list
wrangler secret delete API_TOKEN
