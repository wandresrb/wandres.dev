# El manifiesto declara el contenido esperado de cada dependencia
grep integrity package-lock.json | head -3
# "integrity": "sha512-9f86d081884c7d..."  <- resumen del paquete descargado

# Otros gestores publican el mismo dato en un registro aparte y verificable
cat go.sum | head -2      # modulo, version y resumen, una linea por entrada
