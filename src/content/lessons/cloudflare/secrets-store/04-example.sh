# Crea un almacen a nivel de cuenta
wrangler secrets-store store create mi-almacen

# Guarda un secreto dentro del almacen
wrangler secrets-store secret create <STORE_ID> --name stripe-produccion --scopes workers

# Lista los secretos del almacen (nombres, no valores)
wrangler secrets-store secret list <STORE_ID>
