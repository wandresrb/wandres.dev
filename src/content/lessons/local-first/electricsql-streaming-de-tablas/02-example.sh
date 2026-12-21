# Peticion inicial: dame el log entero de esta forma
curl -i 'http://localhost:3000/v1/shape?table=todos&offset=-1'

# Modo en vivo: la conexion queda abierta esperando novedades
curl -i 'http://localhost:3000/v1/shape?table=todos&live=true&handle=...&offset=0_0'
