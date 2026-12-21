# El patron habitual de DNS para un despliegue moderno:
# raiz     -> registro A o ALIAS hacia la plataforma
# www      -> registro CNAME hacia el destino del proveedor
# el TLS lo emite y renueva la plataforma sin intervencion
