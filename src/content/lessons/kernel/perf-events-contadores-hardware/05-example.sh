# muestreo preciso de ciclos: sin skid, el IP apunta a la instruccion real
perf record -e cycles:pp -F 999 -g ./mi_programa
