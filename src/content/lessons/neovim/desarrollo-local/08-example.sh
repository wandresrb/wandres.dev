# Arranque limpio: ignora tu init personal y usa solo el fichero de reproduccion
nvim --clean -u repro.lua nota.md

# Comprobar el coste de arranque y ordenar por tiempo descendente
nvim --startuptime /tmp/tiempos.log +q && sort -k2 -nr /tmp/tiempos.log | head -20
