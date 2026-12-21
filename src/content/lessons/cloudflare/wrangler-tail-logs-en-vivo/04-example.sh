# Solo las invocaciones que terminaron en error
wrangler tail --status error

# Solo peticiones POST que además fallaron
wrangler tail --status error --method POST

# Solo eventos cuyo contenido incluye una cadena
wrangler tail --search "checkout"

# Por IP del cliente, o por una cabecera concreta
wrangler tail --ip self --header "x-tenant:acme"
