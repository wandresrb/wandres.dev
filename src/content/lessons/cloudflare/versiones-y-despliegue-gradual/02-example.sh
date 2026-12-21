# Crea una version y no la publica: cero peticiones la ejecutan
wrangler versions upload --tag rev-carrito --message "nuevo calculo de portes"

# Publica la version indicada al cien por cien
wrangler versions deploy 4f2c1a9e-... --yes
