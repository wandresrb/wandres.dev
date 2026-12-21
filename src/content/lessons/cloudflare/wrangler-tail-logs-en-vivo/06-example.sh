# Muestra aproximadamente el 1% de las peticiones
wrangler tail --sampling-rate 0.01

# Un 10% de las que además fallaron: errores, pero sin ahogo
wrangler tail --sampling-rate 0.1 --status error
