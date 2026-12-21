# Coste absoluto por fichero cargado, ordenado de mayor a menor
nvim --startuptime /tmp/inicio.log +q && sort -k2 -nr /tmp/inicio.log | head -25

# Comparar el editor desnudo contra el editor con tu configuracion completa
nvim --clean --startuptime /tmp/limpio.log +q ; tail -3 /tmp/limpio.log
