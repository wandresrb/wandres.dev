# cuenta eventos concretos, repite 5 veces y da media con desviacion
perf stat -e cycles,instructions,cache-misses -r 5 ./mi_programa
# cuenta en todo el sistema durante 10 segundos
perf stat -a sleep 10
