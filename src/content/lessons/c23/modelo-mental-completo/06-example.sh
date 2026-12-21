# El sintoma no identifica la causa; la herramienta si. Este es el mapa.
gdb -q ./prog -ex run -ex bt          # logica: donde y con que estado
-fsanitize=address,undefined          # UB y memoria: falla en el punto exacto
-fsanitize=thread                     # carreras: ordenes de acceso conflictivos
readelf -s prog.o | grep FUNC         # ABI: firmas y simbolos que no cuadran
gcc -O0 vs -O2                        # si cambia el comportamiento, es UB
valgrind --tool=massif ./prog         # crecimiento de memoria en el tiempo
perf record -g ./prog && perf report  # rendimiento: donde se va el tiempo
